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
public class ColumnController(ApplicationDbContext db) : ControllerBase
{
    private const double PositionGap = 1000.0;

    // POST: api/Column
    [HttpPost]
    public async Task<ActionResult<ColumnResponse>> CreateColumn(CreateColumnRequest request)
    {
        var userId = User.GetUserId();
        var boardId = request.BoardId!.Value;

        // Check if board exists
        var boardExists = await db.Boards
            .AsNoTracking()
            .AnyAsync(b => b.Id == boardId && b.UserId == userId);

        if (!boardExists)
        {
            return NotFound();
        }

        // Determine the maximum position of columns in board
        var maxPosition = await db.Columns
            .Where(c => c.BoardId == boardId)
            .MaxAsync(c => (double?)c.Position) ?? 0.0;

        // Place column add end of board
        var column = new Column
        {
            BoardId = boardId,
            Name = request.Name.Trim(),
            Color = request.Color,
            Position = maxPosition + PositionGap
        };

        // Add column to database
        db.Columns.Add(column);
        await db.SaveChangesAsync();

        // Assemble column response object
        var response = new ColumnResponse(
            column.Id,
            column.Name,
            column.Color,
            column.Position,
            []
        );

        return Created($"/api/Column/{column.Id}", response);
    }

    // PUT: api/Column/{id}
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ColumnResponse>> UpdateColumn(Guid id, UpdateColumnRequest request)
    {
        var userId = User.GetUserId();

        // Check if column exists
        var column = await db.Columns
            .FirstOrDefaultAsync(c => c.Id == id && c.Board.UserId == userId);

        if (column is null)
        {
            return NotFound();
        }

        // Modify column properties if changed
        column.Name = request.Name.Trim();
        column.Color = request.Color;

        await db.SaveChangesAsync();

        // Assemble column response object
        var response = await db.Columns
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new ColumnResponse(
                c.Id,
                c.Name,
                c.Color,
                c.Position,
                c.BoardTasks
                    .OrderBy(t => t.Position)
                    .Select(t => new BoardTaskSummaryResponse(
                        t.Id,
                        t.ColumnId,
                        t.Title,
                        t.Position,
                        t.Subtasks.Count(s => s.IsCompleted),
                        t.Subtasks.Count
                    ))
                    .ToList()
            ))
            .FirstAsync();

        return Ok(response);
    }

    // PATCH: api/Column/{id}/move
    [HttpPatch("{id:guid}/move")]
    public async Task<IActionResult> MoveColumn(Guid id, MoveColumnRequest request)
    {
        var userId = User.GetUserId();

        // Check if column exists
        var column = await db.Columns
            .FirstOrDefaultAsync(c => c.Id == id && c.Board.UserId == userId);

        if (column is null)
        {
            return NotFound();
        }

        // Modify column position if provided
        column.Position = request.NewPosition!.Value;
        await db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/Column/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteColumn(Guid id)
    {
        var userId = User.GetUserId();

        // Retrieve column
        var column = await db.Columns
            .FirstOrDefaultAsync(c => c.Id == id && c.Board.UserId == userId);

        if (column is null)
        {
            return NotFound();
        }

        // Remove column from database
        db.Columns.Remove(column);
        await db.SaveChangesAsync();

        return NoContent();
    }
}
