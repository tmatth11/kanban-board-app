using KanbanBoardAppApi.Data;
using KanbanBoardAppApi.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace KanbanBoardAppApi.Tests;

public abstract class IntegrationTestBase : IDisposable
{
    protected readonly CustomWebApplicationFactory Factory;
    protected readonly HttpClient Client;

    protected IntegrationTestBase()
    {
        Factory = new CustomWebApplicationFactory();
        Client = Factory.CreateClient();

        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        db.Database.EnsureCreated();
    }

    protected static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    protected async Task<IdentityUser> AuthenticateAsync(string email = "testuser@example.com", string password = "Password123!")
    {
        // Send request to register user
        var registerResult = await Client.PostAsJsonAsync("/register", new { email, password });
        registerResult.EnsureSuccessStatusCode();

        // Send request to login user
        var loginResult = await Client.PostAsJsonAsync("/login", new { email, password });
        loginResult.EnsureSuccessStatusCode();

        // Extract access token from login result
        var json = await loginResult.Content.ReadFromJsonAsync<JsonElement>();
        var accessToken = json.GetProperty("accessToken").GetString();

        // Attach access token to future requests
        Client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", accessToken);

        // Fetch the created user from the database so tests can assert against the userId
        using var scope = Factory.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();

        return (await userManager.FindByEmailAsync(email))!;
    }

    protected async Task<Board> SeedBoardAsync(string userId, string name = "Test Board", string? description = "Test Description")
    {
        // Set up database
        var cancellationToken = TestContext.Current.CancellationToken;
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        // Create new board
        var board = new Board
        {
            UserId = userId,
            Name = name,
            Description = description
        };

        // Add board to database
        db.Boards.Add(board);
        await db.SaveChangesAsync(cancellationToken);

        return board;
    }

    protected async Task<Column> SeedColumnAsync(Guid boardId, string name = "Test Column", ColumnColor columnColor = ColumnColor.Gray, double position = 1000.0)
    {
        // Set up database
        var cancellationToken = TestContext.Current.CancellationToken;
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        // Create new column
        var column = new Column
        {
            BoardId = boardId,
            Name = name,
            Color = columnColor,
            Position = position
        };

        // Add column to database
        db.Columns.Add(column);
        await db.SaveChangesAsync(cancellationToken);

        return column;
    }
    
    protected async Task<BoardTask> SeedBoardTaskAsync(Guid columnId, string title = "Test Task", string description = "Test Description", double position = 1000.0, List<Subtask>? subtasks = null)
    {
        // Set up database
        var cancellationToken = TestContext.Current.CancellationToken;
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        // Create new board task
        var boardTask = new BoardTask
        {
            ColumnId = columnId,
            Title = title,
            Description = description,
            Position = position,
            Subtasks = subtasks ?? []
        };

        // Add board task to database
        db.BoardTasks.Add(boardTask);
        await db.SaveChangesAsync(cancellationToken);

        return boardTask;
    }

    protected async Task<Subtask> SeedSubtaskAsync(Guid boardTaskId, string name = "Test Subtask", bool isCompleted = false, double position = 1000.0)
    {
        // Set up database
        var cancellationToken = TestContext.Current.CancellationToken;
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        // Create new subtask
        var subtask = new Subtask
        {
            BoardTaskId = boardTaskId,
            Name = name,
            IsCompleted = isCompleted,
            Position = position
        };

        // Add subtask to database
        db.Subtasks.Add(subtask);
        await db.SaveChangesAsync(cancellationToken);

        return subtask;
    }

    public void Dispose()
    {
        Client.Dispose();
        Factory.Dispose();
    }
}
