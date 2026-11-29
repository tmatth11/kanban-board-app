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

    // PATCH: api/BoardTask/{id}/title
    [HttpPatch("{id:guid}/title")]
    public async Task<ActionResult<BoardTaskDetailResponse>> UpdateBoardTaskTitle(Guid id, UpdateBoardTaskTitleRequest request)
    {
        var userId = User.GetUserId();

        var task = await db.BoardTasks
            .FirstOrDefaultAsync(t => t.Id == id && t.Column.Board.UserId == userId);

        if (task is null)
        {
            return NotFound();
        }

        task.Title = request.Title.Trim();
        await db.SaveChangesAsync();

        return await GetBoardTaskById(task.Id);
    }

    // PATCH: api/BoardTask/{id}/description
    [HttpPatch("{id:guid}/description")]
    public async Task<ActionResult<BoardTaskDetailResponse>> UpdateBoardTaskDescription(Guid id, UpdateBoardTaskDescriptionRequest request)
    {
        var userId = User.GetUserId();

        var task = await db.BoardTasks
            .FirstOrDefaultAsync(t => t.Id == id && t.Column.Board.UserId == userId);

        if (task is null)
        {
            return NotFound();
        }

        task.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        await db.SaveChangesAsync();

        return await GetBoardTaskById(task.Id);
    }

    // PATCH: api/BoardTask/{id}/column
    [HttpPatch("{id:guid}/column")]
    public async Task<ActionResult<BoardTaskDetailResponse>> UpdateBoardTaskColumn(Guid id, UpdateBoardTaskColumnRequest request)
    {
        var userId = User.GetUserId();
        var targetColumnId = request.ColumnId!.Value;

        var task = await db.BoardTasks
            .Include(t => t.Column)
            .FirstOrDefaultAsync(t => t.Id == id && t.Column.Board.UserId == userId);

        if (task is null)
        {
            return NotFound();
        }

        // Determine if user owns new column if user has moved board task to another column
        if (task.ColumnId != targetColumnId)
        {
            var targetColumnValid = await db.Columns
                .AsNoTracking()
                .AnyAsync(c => c.Id == targetColumnId && c.Board.Id == task.Column.BoardId && c.Board.UserId == userId);

            if (!targetColumnValid)
            {
                return NotFound();
            }

            var maxPosition = await db.BoardTasks
                .Where(t => t.ColumnId == targetColumnId)
                .MaxAsync(t => (double?)t.Position) ?? 0.0;

            task.ColumnId = targetColumnId;
            task.Position = maxPosition + PositionGap;
        }

        await db.SaveChangesAsync();

        return await GetBoardTaskById(task.Id);
    }

    // PATCH: api/BoardTask/{id}/move
    [HttpPatch("{id:guid}/move")]
    public async Task<IActionResult> MoveBoardTask(Guid id, MoveBoardTaskRequest request)
    {
        var userId = User.GetUserId();
        var targetColumnId = request.TargetColumnId!.Value;

        var task = await db.BoardTasks
            .Include(t => t.Column)
            .FirstOrDefaultAsync(t => t.Id == id && t.Column.Board.UserId == userId);

        if (task is null)
        {
            return NotFound();
        }

        // Determine target column belongs to same board and user
        if (task.ColumnId != targetColumnId)
        {
            var targetColumnValid = await db.Columns
                .AsNoTracking()
                .AnyAsync(c => c.Id == targetColumnId && c.BoardId == task.Column.BoardId && c.Board.UserId == userId);

            if (!targetColumnValid)
            {
                return NotFound();
            }

            task.ColumnId = targetColumnId;
        }

        task.Position = request.NewPosition!.Value;
        await db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/BoardTask/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteBoardTask(Guid id)
    {
        var userId = User.GetUserId();

        // Retrieve task
        var task = await db.BoardTasks
            .FirstOrDefaultAsync(t => t.Id == id && t.Column.Board.UserId == userId);

        if (task is null)
        {
            return NotFound();
        }

        // Remove board task from database
        db.BoardTasks.Remove(task);
        await db.SaveChangesAsync();

        return NoContent();
    }
}
