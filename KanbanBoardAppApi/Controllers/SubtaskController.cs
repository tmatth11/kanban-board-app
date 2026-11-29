using KanbanBoardAppApi.Data;
using KanbanBoardAppApi.DTOs;
using KanbanBoardAppApi.Extensions;
using KanbanBoardAppApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Internal;

namespace KanbanBoardAppApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SubtaskController(ApplicationDbContext db) : ControllerBase
{
    private const double PositionGap = 1000.0;

    // POST: api/Subtask
    [HttpPost]
    public async Task<ActionResult<SubtaskResponse>> CreateSubtask(CreateSubtaskRequest request)
    {
        var userId = User.GetUserId();
        var boardTaskId = request.BoardTaskId!.Value;

        var taskExists = await db.BoardTasks
            .AsNoTracking()
            .AnyAsync(t => t.Id == boardTaskId && t.Column.Board.UserId == userId);

        if (!taskExists)
        {
            return NotFound();
        }

        var maxPosition = await db.Subtasks
            .Where(s => s.BoardTaskId == boardTaskId)
            .MaxAsync(s => (double?) s.Position) ?? 0.0;

        var subtask = new Subtask
        {
            BoardTaskId = boardTaskId,
            Name = request.Name.Trim(),
            IsCompleted = false,
            Position = maxPosition + PositionGap
        };

        db.Subtasks.Add(subtask);
        await db.SaveChangesAsync();

        var response = new SubtaskResponse(
            subtask.Id,
            subtask.BoardTaskId,
            subtask.Name,
            subtask.IsCompleted,
            subtask.Position
        );

        return Created($"/api/Subtask/{subtask.Id}", response);
    }

    // PUT: api/Subtask/{id}
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<SubtaskResponse>> UpdateSubtask(Guid id, UpdateSubtaskRequest request)
    {
        var userId = User.GetUserId();
        var subtask = await db.Subtasks
            .FirstOrDefaultAsync(s => s.Id == id && s.BoardTask.Column.Board.UserId == userId);

        if (subtask is null)
        {
            return NotFound();
        }

        subtask.Name = request.Name.Trim();
        subtask.IsCompleted = request.IsCompleted;

        await db.SaveChangesAsync();

        var response = new SubtaskResponse(
            subtask.Id,
            subtask.BoardTaskId,
            subtask.Name,
            subtask.IsCompleted,
            subtask.Position
        );

        return Ok(response);
    }

    // PATCH: api/Subtask/{id}/toggle
    [HttpPatch("{id:guid}/toggle")]
    public async Task<ActionResult<SubtaskResponse>> ToggleSubtask(Guid id)
    {
        var userId = User.GetUserId();
        var subtask = await db.Subtasks
            .FirstOrDefaultAsync(s => s.Id == id && s.BoardTask.Column.Board.UserId == userId);

        if (subtask is null)
        {
            return NotFound();
        }

        subtask.IsCompleted = !subtask.IsCompleted;
        await db.SaveChangesAsync();

        await db.SaveChangesAsync();

        var response = new SubtaskResponse(
            subtask.Id,
            subtask.BoardTaskId,
            subtask.Name,
            subtask.IsCompleted,
            subtask.Position
        );

        return Ok(response);
    }

    // PATCH: api/Subtask/{id}/move
    [HttpPatch("{id:guid}/move")]
    public async Task<IActionResult> MoveSubtask(Guid id, MoveSubtaskRequest request)
    {
        var userId = User.GetUserId();
        var subtask = await db.Subtasks
            .FirstOrDefaultAsync(s => s.Id == id && s.BoardTask.Column.Board.UserId == userId);

        if (subtask is null)
        {
            return NotFound();
        }

        subtask.Position = request.NewPosition!.Value;
        await db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/Subtask/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteSubtask(Guid id)
    {
        var userId = User.GetUserId();
        var subtask = await db.Subtasks
            .FirstOrDefaultAsync(s => s.Id == id && s.BoardTask.Column.Board.UserId == userId);

        if (subtask is null)
        {
            return NotFound();
        }

        db.Subtasks.Remove(subtask);
        await db.SaveChangesAsync();

        return NoContent();
    }
}
