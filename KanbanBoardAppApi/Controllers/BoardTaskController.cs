using KanbanBoardAppApi.Data;
using KanbanBoardAppApi.DTOs;
using KanbanBoardAppApi.Extensions;
using KanbanBoardAppApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KanbanBoardAppApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BoardTaskController(ApplicationDbContext db) : ControllerBase
{
    private const double PositionGap = 1000.0;

    // GET: api/BoardTask/{id}
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<BoardTaskDetailResponse>> GetBoardTaskById(Guid id)
    {
        var userId = User.GetUserId();

        var task = await db.BoardTasks
            .AsNoTracking()
            .Where(t => t.Id == id && t.Column.Board.UserId == userId)
            .Select(t => new BoardTaskDetailResponse(
                t.Id,
                t.ColumnId,
                t.Title,
                t.Description,
                t.Position,
                t.CreatedAt,
                t.Subtasks
                    .OrderBy(s => s.Position)
                    .Select(s => new SubtaskResponse(
                        s.Id,
                        s.BoardTaskId,
                        s.Name,
                        s.IsCompleted,
                        s.Position
                    ))
                    .ToList()
            ))
            .FirstOrDefaultAsync();

        if (task is null)
        {
            return NotFound();
        }

        return Ok(task);
    }

    // POST: api/BoardTask
    [HttpPost]
    public async Task<ActionResult<BoardTaskDetailResponse>> CreateBoardTask(CreateBoardTaskRequest request)
    {
        var userId = User.GetUserId();
        var columnId = request.ColumnId!.Value;

        var columnExists = await db.Columns
            .AsNoTracking()
            .AnyAsync(c => c.Id == columnId && c.Board.UserId == userId);

        if (!columnExists)
        {
            return NotFound();
        }

        var maxPosition = await db.BoardTasks
            .Where(t => t.ColumnId == columnId)
            .MaxAsync(t => (double?)t.Position) ?? 0.0;

        var task = new BoardTask
        {
            ColumnId = columnId,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim(),
            Position = maxPosition + PositionGap,
            Subtasks = request.Subtasks?
                .Select((s, index) => new Subtask
                {
                    Name = s.Name.Trim(),
                    IsCompleted = false,
                    Position = (index + 1) * PositionGap
                })
                .ToList() ?? []
        };

        db.BoardTasks.Add(task);
        await db.SaveChangesAsync();

        var response = new BoardTaskDetailResponse(
            task.Id,
            task.ColumnId,
            task.Title,
            task.Description,
            task.Position,
            task.CreatedAt,
            [.. task.Subtasks
                .OrderBy(s => s.Position)
                .Select(s => new SubtaskResponse(
                    s.Id,
                    s.BoardTaskId,
                    s.Name,
                    s.IsCompleted,
                    s.Position
                ))]
        );

        return CreatedAtAction(nameof(GetBoardTaskById), new { id = task.Id }, response);
    }
}
