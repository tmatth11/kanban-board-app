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
    // GET: api/Board
    [HttpGet]
    public async Task<ActionResult<BoardListResponse>> GetBoards()
    {
        // Restrict user from getting less than 1 board or more than 50 boards
        var userId = User.GetUserId();

        // Get boards belonging to current user
        var boards = await db.Boards
            .AsNoTracking()
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.CreatedAt)
            .ThenByDescending(b => b.Id)
            .Select(b => new BoardSummaryResponse(
                    b.Id,
                    b.Name,
                    b.Description,
                    b.CreatedAt
            ))
            .ToListAsync();

        return Ok(new BoardListResponse(boards));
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
                    .ThenBy(c => c.CreatedAt)
                    .ThenBy(c => c.Id)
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
