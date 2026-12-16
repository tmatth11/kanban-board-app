using KanbanBoardAppApi.Data;
using KanbanBoardAppApi.DTOs;
using KanbanBoardAppApi.Models;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Net;
using System.Text;

namespace KanbanBoardAppApi.Tests.Controllers;

public class ColumnControllerTests : IntegrationTestBase
{
    [Fact]
    public async Task CreateColumn_WhenBoardNotExists_ReturnsNotFound()
    {
        // Prepare request to create column in non-existant board
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new CreateColumnRequest(Guid.CreateVersion7(), "Blue");

        // Send request to create column with non-existant board ID
        var response = await Client.PostAsJsonAsync("/api/Column", request, cancellationToken);

        // Assert that NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task CreateColumn_WhenBoardExists_ReturnsCreatedColumn()
    {
        // Prepare request to create column in existing board
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var request = new CreateColumnRequest(board.Id, "Column Name", ColumnColor.Blue);

        // Send request to create column with existing board ID
        var response = await Client.PostAsJsonAsync("/api/Column", request, cancellationToken);

        // Assert that Created status code was received
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        // Assert that result returned column
        var result = await response.Content.ReadFromJsonAsync<ColumnResponse>(JsonOptions, cancellationToken);
        Assert.NotNull(result);
        Assert.NotEqual(Guid.Empty, result.Id);
        Assert.EndsWith($"/api/Column/{result.Id}", response.Headers.Location?.ToString());

        // Fetch created column in database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var savedColumn = await db.Columns.FindAsync([result.Id], cancellationToken);

        // Assert that saved column is not null
        Assert.NotNull(savedColumn);

        // Assert that column properties match up with column properties used in request
        var expectedColumn = new Column
        {
            Id = savedColumn.Id,
            BoardId = board.Id,
            Name = "Column Name",
            Color = ColumnColor.Blue,
            Position = 1000.0,
            CreatedAt = savedColumn.CreatedAt
        };

        Assert.Equivalent(expectedColumn, savedColumn);

        // Prepare expected response to compare actual response to
        var expectedResponse = new ColumnResponse
        (
            savedColumn.Id,
            "Column Name",
            ColumnColor.Blue,
            1000.0,
            []
        );

        // Verify expected response is equivalent to actual response
        Assert.Equivalent(expectedResponse, result);
    }

    [Fact]
    public async Task UpdateColumn_WhenColumnNotExists_ReturnsNotFound()
    {
        // Prepare request to update non-existant column
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new UpdateColumnRequest("Updated Column Name", ColumnColor.Red);

        // Send request to update non-existant column
        var result = await Client.PutAsJsonAsync($"/api/Column/{Guid.CreateVersion7()}", request, cancellationToken);

        // Assert that NotFound status code was returned
        Assert.Equal(HttpStatusCode.NotFound, result.StatusCode);
    }

    [Fact]
    public async Task UpdateColumn_WhenColumnExists_ReturnsUpdatedColumn()
    {
        // Prepare request to update existing column
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var request = new UpdateColumnRequest("Updated Column Name", ColumnColor.Green);

        // Send request to update existing column
        var response = await Client.PutAsJsonAsync($"/api/Column/{column.Id}", request, cancellationToken);

        // Assert that OK status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Verify correct properties have been returned in result
        var result = await response.Content.ReadFromJsonAsync<ColumnResponse>(JsonOptions, cancellationToken);
        var expectedResponse = new ColumnResponse(
            column.Id,
            "Updated Column Name",
            ColumnColor.Green,
            column.Position,
            []
        );

        Assert.Equivalent(expectedResponse, result);

        // Fetch column from database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var updatedColumn = await db.Columns.FindAsync([column.Id], cancellationToken);

        // Verify the updated column is not null in database
        Assert.NotNull(updatedColumn);

        // Assemble expected column object
        var expectedColumn = new Column
        {
            Id = column.Id,
            BoardId = column.BoardId,
            Name = "Updated Column Name",
            Color = ColumnColor.Green,
            Position = column.Position,
            CreatedAt = column.CreatedAt,
            BoardTasks = column.BoardTasks
        };


        // Verify column properties in database matches up with properties user has modified
        Assert.Equivalent(expectedColumn, updatedColumn);
    }

    [Fact]
    public async Task MoveColumn_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to move non-existant column
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new MoveColumnRequest(2000.0);

        // Send request to move non-existant column
        var result = await Client.PatchAsJsonAsync($"/api/Column/{Guid.CreateVersion7()}/move", request, cancellationToken);

        // Verify NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, result.StatusCode);
    }

    [Fact]
    public async Task MoveColumn_WhenExists_UpdatesColumnPosition()
    {
        // Prepare requset to move existing column
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var request = new MoveColumnRequest(2000.0);

        // Send request to move existing column
        var response = await Client.PatchAsJsonAsync($"/api/Column/{column.Id}/move", request, cancellationToken);

        // Verify NoContent status code has been received
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Fetch column in database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var movedColumn = await db.Columns.FindAsync([column.Id], cancellationToken);

        // Verify column still exists in database
        Assert.NotNull(movedColumn);

        // Verify column position has changed
        Assert.Equal(2000.0, movedColumn.Position);
    }

    [Fact]
    public async Task DeleteColumn_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to delete non-exisant column
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();

        // Send request to delete non-existant column
        var response = await Client.DeleteAsync($"/api/Column/{Guid.CreateVersion7()}", cancellationToken);

        // Verify NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteColumn_WhenExists_DeletesColumn()
    {
        // Prepare request to delete existing column
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);

        // Send request to delete column
        var response = await Client.DeleteAsync($"/api/Column/{column.Id}", cancellationToken);

        // Verify NoContent status code has been received
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Try to fetch deleted column in database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var deletedColumn = await db.Columns.FindAsync([column.Id], cancellationToken);

        // Verify deleted column returns null
        Assert.Null(deletedColumn);
    }
}
