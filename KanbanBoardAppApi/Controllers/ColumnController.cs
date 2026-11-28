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
}
