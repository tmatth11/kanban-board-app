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
public class BoardController(ApplicationDbContext db) : ControllerBase
{
    // GET: api/Board/count
    [HttpGet("count")]
    public async Task<ActionResult<int>> GetBoardCount()
    {
        var userId = User.GetUserId();
        int boardCount= await db.Boards
            .AsNoTracking()
            .Where(b => b.UserId == userId)
            .CountAsync();

        return Ok(boardCount);
    }

    // GET: api/Board?cursor={cursor}&limit={limit}
    [HttpGet]
    public async Task<ActionResult<PaginatedBoardsResponse>> GetBoards(
            [FromQuery] Guid? cursor = null,
            [FromQuery] int limit = 10)
    {
        // Restrict user from getting less than 1 board or more than 50 boards
        var userId = User.GetUserId();
        limit = Math.Clamp(limit, 1, 50);

        // Get all boards belonging to current user
        var query = db.Boards
            .AsNoTracking()
            .Where(b => b.UserId == userId);

        // Check if ID of last previously seen board is provided
        if (cursor.HasValue)
        {
            // Get creation time of last previously seen board
            var cursorCreatedAt = await db.Boards
                .AsNoTracking()
                .Where(b => b.Id == cursor.Value && b.UserId == userId)
                .Select(b => (DateTime?)b.CreatedAt)
                .FirstOrDefaultAsync();

            // Invalid cursor was provided
            if (cursorCreatedAt is null)
            {
                return BadRequest("Invalid cursor.");
            }

            // Get boards created before the last previously seen board
            query = query.Where(b =>
                b.CreatedAt < cursorCreatedAt.Value ||
                (b.CreatedAt == cursorCreatedAt.Value && b.Id.CompareTo(cursor.Value) < 0)
            );
        }

        // Get all needed boards along with 1 extra
        var boards = await query
            .OrderByDescending(b => b.CreatedAt)
            .ThenByDescending(b => b.Id)
            .Take(limit + 1)
            .Select(b => new BoardSummaryResponse(
                    b.Id,
                    b.Name,
                    b.Description,
                    b.CreatedAt
            ))
            .ToListAsync();

        // Remove extra board if there's more
        var hasMore = boards.Count > limit;
        if (hasMore)
        {
            boards.RemoveAt(limit);
        }

        // Set cursor to the last board retrieved if there's more, otherwise set cursor to null
        var nextCursor = hasMore ? boards[^1].Id : (Guid?)null;

        return Ok(new PaginatedBoardsResponse(boards, nextCursor, hasMore));
    }

    // GET: api/Board/{id}
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<BoardDetailResponse>> GetBoardById(Guid id)
    {
        var userId = User.GetUserId();

        // Get board details along with associated columns, tasks, and subtasks
        var board = await db.Boards
            .AsNoTracking()
            .AsSplitQuery()
            .Where(b => b.Id == id && b.UserId == userId)
            .Select(b => new BoardDetailResponse(
                b.Id,
                b.Name,
                b.Description,
                b.CreatedAt,
                b.Columns
                    .OrderBy(c => c.Position)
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
                    .ToList()
            ))
            .FirstOrDefaultAsync();

        if (board is null)
        {
            return NotFound();
        }

        return Ok(board);
    }

    // POST: api/Board
    [HttpPost]
    public async Task<ActionResult<BoardSummaryResponse>> CreateBoard(CreateBoardRequest request)
    {
        var userId = User.GetUserId();

        // Assemble board object to insert
        var board = new Board
        {
            UserId = userId,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim()
        };

        // Add board to database
        db.Boards.Add(board);
        await db.SaveChangesAsync();

        // Assemble response object
        var response = new BoardSummaryResponse(
            board.Id,
            board.Name,
            board.Description,
            board.CreatedAt
        );

        // Return created board
        return CreatedAtAction(nameof(GetBoardById), new { id = board.Id }, response);
    }

    // PUT: api/Board/{id}
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<BoardSummaryResponse>> UpdateBoard(Guid id, UpdateBoardRequest request)
    {
        var userId = User.GetUserId();

        // Retrieve board
        var board = await db.Boards
            .FirstOrDefaultAsync(b => b.Id == id && b.UserId == userId);

        if (board is null)
        {
            return NotFound();
        }

        // Modify board properties if changed
        board.Name = request.Name.Trim();
        board.Description = request.Description?.Trim();

        await db.SaveChangesAsync();

        // Assemble response object
        var response = new BoardSummaryResponse(
            board.Id,
            board.Name,
            board.Description,
            board.CreatedAt
        );

        // Return modified board
        return Ok(response);
    }

    // DELETE: api/Board/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteBoard(Guid id)
    {
        var userId = User.GetUserId();

        // Retrieve board
        var board = await db.Boards
            .FirstOrDefaultAsync(b => b.Id == id && b.UserId == userId);

        if (board is null)
        {
            return NotFound();
        }

        // Remove board from database
        db.Boards.Remove(board);
        await db.SaveChangesAsync();

        return NoContent();
    }
}
