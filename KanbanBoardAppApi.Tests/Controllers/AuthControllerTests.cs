using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using System.Net;
using System.Text.Json;

namespace KanbanBoardAppApi.Tests.Controllers;

public class AuthControllerTests : IntegrationTestBase
{
    [Fact]
    public async Task Logout_WhenAuthenticated_RotatesSecurityStamp()
    {
        // Set up request to log out
        var cancellationToken = TestContext.Current.CancellationToken;
        var user = await AuthenticateAsync();
        var originalStamp = user.SecurityStamp;

        // Send request to log out
        var response = await Client.PostAsync("/api/Auth/logout", content: null, cancellationToken);

        // Assert that request to logout returns No Content status code
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Get user by ID
        using var scope = Factory.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        var updatedUser = await userManager.FindByIdAsync(user.Id);

        // Assert that user still exists and security stamp has been updated
        Assert.NotNull(updatedUser);
        Assert.NotEqual(originalStamp, updatedUser.SecurityStamp);
    }

    [Fact]
    public async Task Logout_WhenNotAuthenticated_ReturnsUnauthorized()
    {
        // Send request to log out when user is not authenticated
        var cancellationToken = TestContext.Current.CancellationToken;
        var response = await Client.PostAsync("/api/Auth/logout", content: null, cancellationToken);

        // Assert that user receives Unauthorized status code
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task GetCurrentUser_WhenAuthenticated_ReturnsUserId()
    {
        // Prepare cancellation token and expected user
        var cancellationToken = TestContext.Current.CancellationToken;
        var expectedUser = await AuthenticateAsync();

        // Send request to get current user when user is authenticated
        var response = await Client.GetAsync("/api/Auth/me", cancellationToken);

        // Assert that Ok status code has been received
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        // Assert that correct user ID has been returned
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(cancellationToken);
        Assert.Equal(expectedUser.Id, body.GetProperty("id").GetString());
    }

    [Fact]
    public async Task GetCurrentUser_WhenNotAuthenticated_ReturnsUnauthorized()
    {
        // Send request to get current user when user is not authenticated
        var cancellationToken = TestContext.Current.CancellationToken;
        var response = await Client.GetAsync("/api/Auth/me", cancellationToken);

        // Assert that user receives Unauthorized status code
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}
