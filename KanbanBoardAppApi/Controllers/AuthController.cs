using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace KanbanBoardAppApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AuthController(UserManager<IdentityUser> userManager) : ControllerBase
{
    // POST: api/Auth/logut
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var user = await userManager.GetUserAsync(User);
        if (user is null)
        {
            return Unauthorized();
        }

        await userManager.UpdateSecurityStampAsync(user);

        return NoContent();
    }

    // GET: api/Auth/me
    [HttpGet("me")]
    public async Task<IActionResult> GetCurrentUser()
    {
        var user = await userManager.GetUserAsync(User);

        if (user is null)
        {
            return Unauthorized();
        }

        return Ok(new
        {
            user.Id
        });
    }
}
