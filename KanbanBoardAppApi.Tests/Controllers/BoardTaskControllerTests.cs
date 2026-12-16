using KanbanBoardAppApi.Data;
using KanbanBoardAppApi.DTOs;
using KanbanBoardAppApi.Models;
using Microsoft.AspNetCore.Components;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Net;
using System.Text;

namespace KanbanBoardAppApi.Tests.Controllers;

public class BoardTaskControllerTests : IntegrationTestBase
{
    [Fact]
    public async Task GetBoardTaskById_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to get non-existant board task
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();

        // Send request to get non-existant board task
        var response = await Client.GetAsync($"/api/BoardTask/{Guid.CreateVersion7()}", cancellationToken);

        // Verify NotFound status code has been returned
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetBoardTaskById_WhenExists_ReturnsBoardTask()
    {
        // Prepare request to get existing board task
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var subtask2 = new Subtask { Name = "Second", IsCompleted = true, Position = 2000.0 };
        var subtask1 = new Subtask { Name = "First", IsCompleted = false, Position = 1000.0 };
        var boardTask = await SeedBoardTaskAsync(column.Id, "New task title", "New task description", 2000.0, [subtask2, subtask1]);

        // Send request to get existing board task
        var response = await Client.GetAsync($"/api/BoardTask/{boardTask.Id}", cancellationToken);

        // Verify OK status code has been returned
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Fetch board task from response
        var result = await response.Content.ReadFromJsonAsync<BoardTaskDetailResponse>(JsonOptions, cancellationToken);

        // Create expected board task object for comparison
        var expected = new BoardTaskDetailResponse(
            boardTask.Id,
            column.Id,
            "New task title",
            "New task description",
            2000.0,
            boardTask.CreatedAt,
            [
                new SubtaskResponse(subtask1.Id, boardTask.Id, "First", false, 1000.0),
                new SubtaskResponse(subtask2.Id, boardTask.Id, "Second", true, 2000.0),
            ]
        );

        // Verify expected board task is equivalent to result board task
        Assert.Equivalent(expected, result);
    }

    [Fact]
    public async Task CreateBoardTask_WhenColumnNotExists_ReturnsNotFound()
    {
        // Prepare request to create board task in non-existant column
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new CreateBoardTaskRequest(Guid.CreateVersion7(), "New task title", "New task description", []);

        // Send request to create board task in non-existant column
        var result = await Client.PostAsJsonAsync($"/api/BoardTask", request, cancellationToken);

        // Verify NotFound status code has been returned
        Assert.Equal(HttpStatusCode.NotFound, result.StatusCode);
    }

    [Fact]
    public async Task CreateBoardTask_WhenColumnExists_ReturnsBoardTask()
    {
        // Prepare request to create board task in existing column
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var request = new CreateBoardTaskRequest(column.Id, "Cool task title", "Cool task description", [new CreateInitialSubtaskRequest("Subtask 1"), new CreateInitialSubtaskRequest("Subtask 2")]);

        // Send request to create board task in existing column
        var response = await Client.PostAsJsonAsync($"/api/BoardTask", request, cancellationToken);

        // Verify Created status code has been returned
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        // Read content from response
        var result = await response.Content.ReadFromJsonAsync<BoardTaskDetailResponse>(JsonOptions, cancellationToken);

        // Verify result is not null
        Assert.NotNull(result);

        // Verify result ends new board task ID
        Assert.EndsWith($"/api/BoardTask/{result.Id}", response.Headers.Location?.ToString());

        // Fetch created board task from database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var savedTask = await db.BoardTasks.Include(t => t.Subtasks).FirstOrDefaultAsync(t => t.Id == result.Id, cancellationToken);

        // Verify new board task in database does not returned null
        Assert.NotNull(savedTask);

        // Verify saved task has same properties as task sent in request
        var orderedSubtasks = savedTask.Subtasks.OrderBy(s => s.Position).ToList();
        var expectedTask = new BoardTask
        {
            Id = savedTask.Id,
            ColumnId = column.Id,
            Title = "Cool task title",
            Description = "Cool task description",
            Position = 1000.0,
            CreatedAt = savedTask.CreatedAt,
            Subtasks = 
            [
                new Subtask { Id = orderedSubtasks[0].Id, BoardTaskId = savedTask.Id, BoardTask = savedTask, Name = "Subtask 1", IsCompleted = false, Position = 1000.0, CreatedAt = orderedSubtasks[0].CreatedAt },          
                new Subtask { Id = orderedSubtasks[1].Id, BoardTaskId = savedTask.Id, BoardTask = savedTask, Name = "Subtask 2", IsCompleted = false, Position = 2000.0, CreatedAt = orderedSubtasks[1].CreatedAt },          
            ]
        };

        Assert.Equivalent(expectedTask, savedTask);

        // Prepare expected response to compare actual response to
        var expectedResponse = new BoardTaskDetailResponse(
            savedTask.Id,
            column.Id,
            "Cool task title",
            "Cool task description",
            1000.0,
            savedTask.CreatedAt,
            [
                new SubtaskResponse(orderedSubtasks[0].Id, savedTask.Id, "Subtask 1", false, 1000.0),
                new SubtaskResponse(orderedSubtasks[1].Id, savedTask.Id, "Subtask 2", false, 2000.0)
            ]
        );

        // Verify expected response is equivalent to actual response
        Assert.Equivalent(expectedResponse, result);
    }

    [Fact]
    public async Task UpdateBoardTaskTitle_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to update title of non-existant board task
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new UpdateBoardTaskTitleRequest("Updated title");

        // Send request to update non-existant board task
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{Guid.CreateVersion7()}/title", request, cancellationToken);

        // Verify response returns NotFound
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBoardTaskTitle_WhenExists_ReturnsUpdatedBoardTask()
    {
        // Prepare request to update title of existing board task
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var task = await SeedBoardTaskAsync(column.Id, "Old title", "Keep description");
        var request = new UpdateBoardTaskTitleRequest("New title");

        // Send request to update board task title
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{task.Id}/title", request, cancellationToken);

        // Verify OK status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Read content from response
        var result = await response.Content.ReadFromJsonAsync<BoardTaskDetailResponse>(JsonOptions, cancellationToken);

        // Assemble expected response to compare result to
        var expectedResponse = new BoardTaskDetailResponse(
            task.Id,
            column.Id,
            "New title",
            "Keep description",
            task.Position,
            task.CreatedAt,
            []
        );

        // Compare expected response with actual response
        Assert.Equivalent(expectedResponse, result);

        // Fetch updated board task from database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var updatedTask = await db.BoardTasks.FindAsync([task.Id], cancellationToken);

        // Verify updated task still exists in database
        Assert.NotNull(updatedTask);

        // Assemble expected task to compare with task in database
        var expectedTask = new BoardTask
        {
            Id = task.Id,
            ColumnId = column.Id,
            Title = "New title",
            Description = "Keep description",
            Position = task.Position,
            CreatedAt = task.CreatedAt
        };

        // Verify expected task is equivalent to updated task
        Assert.Equivalent(expectedTask, updatedTask);
    }

    [Fact]
    public async Task UpdateBoardTaskDescription_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to update description of non-existant board task
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();
        var request = new UpdateBoardTaskDescriptionRequest("Updated description");

        // Send request to update non-existant board task
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{Guid.CreateVersion7()}/description", request, cancellationToken);

        // Verify response returns NotFound
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBoardTaskDescription_WhenExists_ReturnsUpdatedBoardTask()
    {
        // Prepare request to update description of existing board task
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var task = await SeedBoardTaskAsync(column.Id, "Keep title", "Old description");
        var request = new UpdateBoardTaskDescriptionRequest("New description");

        // Send request to update board task description
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{task.Id}/description", request, cancellationToken);

        // Verify OK status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Read content from response
        var result = await response.Content.ReadFromJsonAsync<BoardTaskDetailResponse>(JsonOptions, cancellationToken);

        // Assemble expected response to compare result to
        var expectedResponse = new BoardTaskDetailResponse(
            task.Id,
            column.Id,
            "Keep title",
            "New description",
            task.Position,
            task.CreatedAt,
            []
        );

        // Compare expected response with actual response
        Assert.Equivalent(expectedResponse, result);

        // Fetch updated board task from database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var updatedTask = await db.BoardTasks.FindAsync([task.Id], cancellationToken);

        // Verify updated task still exists in database
        Assert.NotNull(updatedTask);

        // Assemble expected task to compare with task in database
        var expectedTask = new BoardTask
        {
            Id = task.Id,
            ColumnId = column.Id,
            Title = "Keep title",
            Description = "New description",
            Position = task.Position,
            CreatedAt = task.CreatedAt
        };

        // Verify expected task is equivalent to updated task
        Assert.Equivalent(expectedTask, updatedTask);
    }

    [Fact]
    public async Task UpdateBoardTaskColumn_WhenBoardTaskNotExists_ReturnsNotFound()
    {
        // Prepare request to update column of non-existant board task
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var request = new UpdateBoardTaskColumnRequest(column.Id);

        // Send request to update column of non-existant board task
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{Guid.CreateVersion7()}/column", request, cancellationToken);

        // Verify NotFound status code has been returned
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBoardColumn_WhenColumnNotExists_ReturnsNotFound()
    {
        // Prepare request to update board task to non-existant column
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var startColumn = await SeedColumnAsync(board.Id, "Start Column", ColumnColor.Gray, 1000.0);
        var boardTask = await SeedBoardTaskAsync(startColumn.Id);
        var request = new UpdateBoardTaskColumnRequest(Guid.CreateVersion7());

        // Send request to update board task to non-existant column
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{boardTask.Id}/column", request, cancellationToken);

        // Verify NotFound status code has been received
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UpdateBoardColumn_WhenColumnExists_ReturnsUpdatedBoardTask()
    {
        // Prepare request to update board task to existing column
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var startColumn = await SeedColumnAsync(board.Id, "Start Column", ColumnColor.Gray, 1000.0);
        var endColumn = await SeedColumnAsync(board.Id, "End Column", ColumnColor.Gray, 2000.0);
        var boardTask = await SeedBoardTaskAsync(startColumn.Id, "Task To Move", "Description", 1000.0);
        var request = new UpdateBoardTaskColumnRequest(endColumn.Id);

        // Send request to update board task to existing column
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{boardTask.Id}/column", request, cancellationToken);

        // Verify OK status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Extract content from response
        var result = await response.Content.ReadFromJsonAsync<BoardTaskDetailResponse>(JsonOptions, cancellationToken);

        // Assemble expected response to compare with actual response
        var expectedResponse = new BoardTaskDetailResponse(boardTask.Id, endColumn.Id, "Task To Move", "Description", 1000.0, boardTask.CreatedAt, []);

        // Compare expected response with actual response
        Assert.Equivalent(expectedResponse, result);

        // Fetch updated board task from database
        var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var updatedTask = await db.BoardTasks.FindAsync([boardTask.Id], cancellationToken);

        // Verify the updated task still exists
        Assert.NotNull(updatedTask);

        // Assemble expected task to compare with saved task in database
        var expectedTask = new BoardTask
        {
            Id = boardTask.Id,
            ColumnId = endColumn.Id,
            Title = "Task To Move",
            Description = "Description",
            Position = 1000.0,
            CreatedAt = boardTask.CreatedAt
        };

        // Verify expected task is equivalent to task updated in database
        Assert.Equivalent(expectedTask, updatedTask);
    }

    [Fact]
    public async Task MoveBoardTask_WhenBoardTaskNotExists_ReturnsNotFound()
    {
        // Prepare request to move non-existant board task
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var request = new MoveBoardTaskRequest(column.Id, 1000.0);

        // Send request to move non-existant board task
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{Guid.CreateVersion7()}/move", request, cancellationToken);

        // Verify NotFound status code has been returned
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task MoveBoardTask_WhenTargetColumnNotExists_ReturnsNotFound()
    {
        // Prepare request to move existing board task to non-existant column
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var startColumn = await SeedColumnAsync(board.Id);
        var boardTask = await SeedBoardTaskAsync(startColumn.Id);
        var request = new MoveBoardTaskRequest(Guid.CreateVersion7(), 1000.0);

        // Send request to move existing board task to non-existant column
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{boardTask.Id}/move", request, cancellationToken);

        // Verify NotFound status code has been returned
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task MoveBoardTask_WhenTargetColumnExists_MovesBoardTask()
    {
        // Prepare request to move existing board task to existing column
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var startColumn = await SeedColumnAsync(board.Id, "Start column", ColumnColor.Gray, 1000.0);
        var endColumn = await SeedColumnAsync(board.Id, "End column", ColumnColor.Gray, 2000.0);
        var boardTask = await SeedBoardTaskAsync(startColumn.Id, "Task To Move", "Task Description", 2000.0, []);
        var request = new MoveBoardTaskRequest(endColumn.Id, 1000.0);

        // Send request to move existing board task to existing column
        var response = await Client.PatchAsJsonAsync($"/api/BoardTask/{boardTask.Id}/move", request, cancellationToken);

        // Verify NoContent status code has been returned
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Fetch moved board task in database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var movedBoardTask = await db.BoardTasks.FindAsync([boardTask.Id], cancellationToken);

        // Assemble expected board task to compare with board task in database
        var expectedBoardTask = new BoardTask
        {
            Id = boardTask.Id,
            ColumnId = endColumn.Id,
            Title = "Task To Move",
            Description = "Task Description",
            Position = 1000.0,
            CreatedAt = boardTask.CreatedAt
        };

        // Verify expected task is equivalent to task moved in database
        Assert.Equivalent(expectedBoardTask, movedBoardTask);
    }

    [Fact]
    public async Task DeleteBoardTask_WhenNotExists_ReturnsNotFound()
    {
        // Prepare request to delete non-existant board task
        var cancellationToken = TestContext.Current.CancellationToken;
        await AuthenticateAsync();

        // Send request to delete non-existant board task
        var response = await Client.DeleteAsync($"/api/BoardTask/{Guid.CreateVersion7()}", cancellationToken);

        // Verify NotFound status code has been returned
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteBoardTask_WhenExists_DeletesBoardTask()
    {
        // Prepare request to delete existing board task
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var board = await SeedBoardAsync(user.Id);
        var column = await SeedColumnAsync(board.Id);
        var boardTask = await SeedBoardTaskAsync(column.Id);

        // Send request to delete board task
        var response = await Client.DeleteAsync($"/api/BoardTask/{boardTask.Id}", cancellationToken);

        // Verify NoContent status code has been returned
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Try to fetch deleted board task in database
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var deletedBoardTask = await db.BoardTasks.FindAsync([boardTask.Id], cancellationToken);

        // Verify board task does not exist anymore
        Assert.Null(deletedBoardTask);
    }
}
