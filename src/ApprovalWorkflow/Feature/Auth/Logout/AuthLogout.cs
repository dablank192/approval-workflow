using System;
using ApprovalWorkflow.Common.Api;
using ApprovalWorkflow.Feature.Auth.Login;
using ApprovalWorkflow.Infrastructure.Persistence;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace ApprovalWorkflow.Feature.Auth.Logout;

public class AuthLogout(
    ISender sender
) : AuthApi
{
    [ProducesResponseType(statusCode: StatusCodes.Status204NoContent)]
    [HttpPost("logout")]
    public async Task<IActionResult> HandleAsync()
    {
        Response.Cookies.Delete(
            key: "access_token",
            options: new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Lax,
                Path = "/"
            }
        );

        return NoContent();
    }
}
