using KanbanBoardAppApi.Data;
using KanbanBoardAppApi.DTOs;
using KanbanBoardAppApi.Models;
using Microsoft.Extensions.DependencyInjection;
using System.Net;

namespace KanbanBoardAppApi.Tests.Controllers;

public class BoardControllerTests : IntegrationTestBase
{
    [Fact]
    public async Task GetBoards_ReturnsListOfBoards()
    {
        // Prepare request to get list of boards
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        await SeedBoardAsync(user.Id);

        // Send request to get list of boards
        var response = await Client.GetAsync("/api/Board", cancellationToken);

        // Assert that OK status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Assert that result returns list of boards
        var result = await response.Content.ReadFromJsonAsync<BoardListResponse>(cancellationToken);

        Assert.NotNull(result);
        Assert.NotNull(result.Boards);
    }

    [Fact]
    public async Task GetBoardById_WhenNotExists_ReturnsNotFound()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();

        // Send request to get board by ID
        var response = await Client.GetAsync($"/api/Board/idk", cancellationToken);

        // Assert that status code received is Not Found
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetBoardById_WhenExists_ReturnsBoard()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var expected = new BoardDetailResponse(
            board.Id,
            board.Name,
            board.Description,
            board.CreatedAt,
            []);

        // Send request to get list of get board its ID
        var response = await Client.GetAsync($"/api/Board/{board.Id}", cancellationToken);

        // Assert that succesful status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Assert that correct board has been returned
        var result = await response.Content.ReadFromJsonAsync<BoardDetailResponse>(cancellationToken);

        Assert.Equivalent(expected, result);
    }

    [Fact]
    public async Task CreateBoard_ReturnsCreatedBoard()
    {
        // Prepare request to create board
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();

        var request = new CreateBoardRequest("A new board", "Board description");

        // Send request to create board
        var response = await Client.PostAsJsonAsync("/api/Board", request, cancellationToken);

        // Assert that Created status code was returned
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        // Assert that result returned board
        var result = await response.Content.ReadFromJsonAsync<BoardSummaryResponse>(cancellationToken);
        Assert.NotNull(result);
        Assert.NotEqual(Guid.Empty, result.Id);
        Assert.EndsWith($"/api/Board/{result.Id}", response.Headers.Location?.ToString());

        // Fetch created board from database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var savedBoard = await db.Boards.FindAsync([result.Id], cancellationToken);

        // Assert that savedBoard is not null
        Assert.NotNull(savedBoard);

        // Verify saved board has same title and description as board sent in earlier request
        var expectedBoard = new Board
        {
            Id = savedBoard.Id,
            UserId = user.Id,
            Name = "A new board",
            Description = "Board description",
            CreatedAt = savedBoard.CreatedAt
        };

        Assert.Equivalent(expectedBoard, savedBoard);

        // Verify that every property of the response matches the result
        var expectedResponse = new BoardSummaryResponse(
            savedBoard.Id,
            "A new board",
            "Board description",
            savedBoard.CreatedAt
        );

        Assert.Equivalent(expectedResponse, result);
    }

    [Fact]
    public async Task UpdateBoard_WhenNotExists_ReturnsNotFound()
    {
        // Send request to update non-existant board
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = Client.PutAsJsonAsync("Updated name", "Updated description", cancellationToken);

        // Send request to modify non-existant board
        var response = await Client.PutAsJsonAsync($"/api/Board/sdfsdf", request, cancellationToken);

        // Assert that NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBoard_WhenExists_ReturnsUpdatedBoard()
    {
        // Send request to update existing board
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id, "Original name", "Original description");
        var request = new UpdateBoardRequest("Updated name", "Updated description");

        // Send request to update board
        var response = await Client.PutAsJsonAsync($"/api/Board/{board.Id}", request, cancellationToken);

        // Assert that OK status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Verify response DTO properties match up with requests's
        var result = await response.Content.ReadFromJsonAsync<BoardSummaryResponse>(cancellationToken);
        var expectedResponse = new BoardSummaryResponse(
            board.Id,
            "Updated name",
            "Updated description", 
            board.CreatedAt
        );

        Assert.Equivalent(expectedResponse, result);

        // Fetch board from database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var updatedBoard = await db.Boards.FindAsync([board.Id], cancellationToken);

        // Verify that the board is not null
        Assert.NotNull(updatedBoard);

        // Assemble expected board object
        var expectedBoard = new Board
        {
            Id = board.Id,
            UserId = user.Id,
            Name = "Updated name",
            Description = "Updated description",
            CreatedAt = board.CreatedAt
        };

        // Verify board in database matches up with board that was sent in request
        Assert.Equivalent(expectedBoard, updatedBoard);
    }

    [Fact]
    public async Task DeleteBoard_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to delete non-existant board
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();

        // Send request to delete non-existant board
        var response = await Client.DeleteAsync($"/api/Board/idk", cancellationToken);

        // Verify that NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteBoard_WhenExists_DeletesBoard()
    {
        // Prepare request to delete existing board
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);

        // Send request to delete existing board
        var response = await Client.DeleteAsync($"/api/Board/{board.Id}", cancellationToken);

        // Verify that NoContent status code has been received
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Try to fetch board in database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var deletedBoard = await db.Boards.FindAsync([board.Id], cancellationToken);

        // Verify that deleted board returns null
        Assert.Null(deletedBoard);
    }
}
