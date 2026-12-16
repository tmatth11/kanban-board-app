using KanbanBoardAppApi.Data;
using KanbanBoardAppApi.DTOs;
using KanbanBoardAppApi.Models;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Net;
using System.Text;

namespace KanbanBoardAppApi.Tests.Controllers;

public class SubtaskControllerTests : IntegrationTestBase
{
    [Fact]
    public async Task CreateSubtask_WhenTaskNotExists_ReturnsNotFound()
    {
        // Prepare request to create subtask in non-existant task
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new CreateSubtaskRequest(Guid.CreateVersion7(), "New subtask");

        // Send request to create subtask in non-existant task
        var response = await Client.PostAsJsonAsync($"/api/Subtask", request, cancellationToken);

        // Verify NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task CreateSubtask_WhenTaskExists_ReturnsCreatedSubtask()
    {
        // Prepare request to create subtask in existing task
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var task = await SeedBoardTaskAsync(column.Id);
        var request = new CreateSubtaskRequest(task.Id, "New subtask");

        // Send request to create subtask in existing task
        var response = await Client.PostAsJsonAsync($"/api/Subtask", request, cancellationToken);

        // Verify Created status code has been received
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        // Read content from response
        var result = await response.Content.ReadFromJsonAsync<SubtaskResponse>(JsonOptions, cancellationToken);

        // Verify result is not null
        Assert.NotNull(result);

        // Verify result location ends with new subtask ID
        Assert.EndsWith($"/api/Subtask/{result.Id}", response.Headers.Location?.ToString());

        // Fetch create subtask from database
        var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var savedSubtask = await db.Subtasks.FindAsync([result.Id], cancellationToken);

        // Verify new subtask in database does not return null
        Assert.NotNull(savedSubtask);

        // Verify saved subtask has same properties as subtask sent in request
        var expectedSubtask = new Subtask
        {
            Id = savedSubtask.Id,
            BoardTaskId = task.Id,
            Name = "New subtask",
            IsCompleted = false,
            Position = 1000.0,
            CreatedAt = savedSubtask.CreatedAt
        };

        Assert.Equivalent(expectedSubtask, savedSubtask);

        // Verify expected response is equivalent to actual response
        var expectedResponse = new SubtaskResponse
        (
            savedSubtask.Id,
            task.Id,
            "New subtask",
            false,
            1000.0
        );

        Assert.Equivalent(expectedResponse, result);
    }

    [Fact]
    public async Task UpdateSubtask_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to update non-existant subtask
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new UpdateSubtaskRequest("New subtask name");

        // Send request to update non-existant subtask
        var response = await Client.PatchAsJsonAsync($"/api/Subtask/{Guid.CreateVersion7()}/name", request, cancellationToken);

        // Verify resposne returns NotFound status code
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UpdateSubtask_WhenExists_ReturnsUpdatedSubtask()
    {
        // Prepare request to update existing subtask
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var boardTask = await SeedBoardTaskAsync(column.Id);
        var subtask = await SeedSubtaskAsync(boardTask.Id);
        var request = new UpdateSubtaskRequest("Updated name");

        // Send request to update existing subtask
        var response = await Client.PatchAsJsonAsync($"/api/Subtask/{subtask.Id}/name", request, cancellationToken);

        // Verify OK status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Read content from response
        var result = await response.Content.ReadFromJsonAsync<SubtaskResponse>(JsonOptions, cancellationToken);

        // Assemble expected response to compare result to
        var expectedResponse = new SubtaskResponse(
            subtask.Id,
            boardTask.Id,
            "Updated name",
            false,
            1000.0
        );

        // Compare expected response to actual response
        Assert.Equivalent(expectedResponse, result);

        // Fetch updated subtask from database
        var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var updatedSubtask = await db.Subtasks.FindAsync([subtask.Id], cancellationToken);

        // Verify updated subtask still exists in database
        Assert.NotNull(updatedSubtask);

        // Assemble expected subtask to compare with task in database
        var expectedSubtask = new Subtask
        {
            Id = subtask.Id,
            BoardTaskId = boardTask.Id,
            Name = "Updated name",
            IsCompleted = false,
            Position = 1000.0,
            CreatedAt = subtask.CreatedAt
        };

        // Verify expected subtask is equivalent to task in database
        Assert.Equivalent(expectedSubtask, updatedSubtask);
    }

    [Fact]
    public async Task ToggleSubtask_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to toggle non-existant subtask
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();

        // Send request to toggle non-existant subtask
        var response = await Client.PatchAsync($"/api/Subtask/{Guid.CreateVersion7()}/toggle", null, cancellationToken);

        // Verify NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task ToggleSubtask_WhenExists_TogglesSubtaskStatus()
    {
        // Prepare request to toggle existing subtask
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var boardTask = await SeedBoardTaskAsync(column.Id);
        var subtask = await SeedSubtaskAsync(boardTask.Id, "My subtask");

        // Send request to toggle existing subtask
        var response = await Client.PatchAsync($"/api/Subtask/{subtask.Id}/toggle", null, cancellationToken);

        // Verify OK status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Read content from response
        var result = await response.Content.ReadFromJsonAsync<SubtaskResponse>(JsonOptions, cancellationToken);

        // Assemble expected response to compare result to
        var expectedResponse = new SubtaskResponse
        (
            subtask.Id,
            boardTask.Id,
            "My subtask",
            true,
            1000.0
        );

        // Verify expected response is equivalent to actual response
        Assert.Equivalent(expectedResponse, result);

        // Fetch subtask from database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var updatedSubtask = await db.Subtasks.FindAsync([subtask.Id], cancellationToken);

        // Verify updated subtask still exists in database
        Assert.NotNull(updatedSubtask);

        // Assemble expected subtask to compare with subtask in database
        var expectedSubtask = new Subtask
        {
            Id = subtask.Id,
            BoardTaskId = boardTask.Id,
            Name = subtask.Name,
            IsCompleted = true,
            Position = 1000.0,
            CreatedAt = subtask.CreatedAt
        };

        // Verify expected subtask is equivalent to subtask in database
        Assert.Equivalent(expectedSubtask, updatedSubtask);
    }

    [Fact]
    public async Task MoveSubtask_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to move non-existant subtask
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new MoveSubtaskRequest(9000.0);

        // Send request to move non-existant subtask
        var response = await Client.PatchAsJsonAsync($"/api/Subtask/{Guid.CreateVersion7()}/move", request, cancellationToken);

        // Verify NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task MoveSubtask_WhenExists_MovesSubtask()
    {
        // Prepare request to move existing subtask
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var boardTask = await SeedBoardTaskAsync(column.Id);
        var subtask = await SeedSubtaskAsync(boardTask.Id);
        var request = new MoveSubtaskRequest(9000.0);

        // Send request to move existing subtask
        var response = await Client.PatchAsJsonAsync($"/api/Subtask/{subtask.Id}/move", request, cancellationToken);

        // Verify NoContent status code has been received
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Fetch subtask from database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var updatedSubtask = await db.Subtasks.FindAsync([subtask.Id], cancellationToken);

        // Verify updated subtask still exists in database
        Assert.NotNull(updatedSubtask);

        // Assemble expected subtask to compare with subtask in database
        var expectedSubtask = new Subtask
        {
            Id = subtask.Id,
            BoardTaskId = boardTask.Id,
            Name = subtask.Name,
            IsCompleted = subtask.IsCompleted,
            Position = 9000.0,
            CreatedAt = subtask.CreatedAt
        };

        // Verify expected subtask is equivalent to subtask in database
        Assert.Equivalent(expectedSubtask, updatedSubtask);
    }

    [Fact]
    public async Task DeleteSubtask_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to delete non-existant subtask
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();

        // Send request to delete non-existant subtask
        var response = await Client.DeleteAsync($"/api/Subtask/{Guid.CreateVersion7()}", cancellationToken);

        // Verify NotFound status code has been returned
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteSubtask_WhenExists_DeletesSubtask()
    {
        // Prepare request to delete existing subtask
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var boardTask = await SeedBoardTaskAsync(column.Id);
        var subtask = await SeedSubtaskAsync(boardTask.Id);

        // Send request to delete subtask
        var response = await Client.DeleteAsync($"/api/Subtask/{subtask.Id}", cancellationToken);

        // Verify NoContent status code has been returned
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Try to fetch deleted subtask in database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var deletedSubtask = await db.Subtasks.FindAsync([subtask.Id], cancellationToken);

        // Verify board task does not exist anymore
        Assert.Null(deletedSubtask);
    }
}
