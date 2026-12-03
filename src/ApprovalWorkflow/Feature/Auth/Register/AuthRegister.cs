using System;
using ApprovalWorkflow.Common.Api;
using ApprovalWorkflow.Feature.Auth.Exceptions;
using ApprovalWorkflow.Infrastructure.Authentication;
using ApprovalWorkflow.Infrastructure.Persistence;
using ApprovalWorkflow.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApprovalWorkflow.Feature.Auth.Register;

public record AuthRegisterCommand(
    string DisplayName,
    string Email,
    string Password
) : IRequest<AuthRegisterResult>;
public record AuthRegisterResult(
    Guid UserId
);

public class UserRegister(
    ISender sender
) : AuthApi
{
    [HttpPost("register", Name = "AuthRegister")]
    [ProducesResponseType<ApiResponse<AuthRegisterResult>>(StatusCodes.Status201Created)]
    public async Task<IActionResult> HandleAsync([FromBody] AuthRegisterCommand req, CancellationToken ct)
    {
        var result = await sender.Send(req, ct);

        var response = ApiResponse<AuthRegisterResult>.Success(
            data: result,
            message: "Account created successfully"
        );

        return StatusCode(
            statusCode: StatusCodes.Status201Created,
            value: response
        );
    }
}

public class Handler(
    AppDbContext dbContext
) : IRequestHandler<AuthRegisterCommand, AuthRegisterResult>
{
    public async Task<AuthRegisterResult> Handle(AuthRegisterCommand req, CancellationToken ct)
    {
        var hashedPassword = Hasher.Hash(currentPassword: req.Password);
        var normalizeEmail = req.Email.Trim().ToLowerInvariant();

        var emailExisted = await dbContext.User.AnyAsync(
            t => t.Email == normalizeEmail
            ,ct
        );

        if(emailExisted) throw new DuplicateEmailException(
            reason: "Email Already Existed"
        );

        var newUser = new Infrastructure.Persistence.Entities.User
        {
            Email = normalizeEmail,
            Password = hashedPassword,
            DisplayName = req.DisplayName
        };

        dbContext.User.Add(newUser);
        await dbContext.SaveChangesAsync(ct);

        return new AuthRegisterResult(
            UserId: newUser.Id
            );
    }
}
