using KanbanBoardAppApi.Data;
using KanbanBoardAppApi.DTOs;
using KanbanBoardAppApi.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KanbanBoardAppApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BoardTaskController(ApplicationDbContext db) : ControllerBase
{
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
}
