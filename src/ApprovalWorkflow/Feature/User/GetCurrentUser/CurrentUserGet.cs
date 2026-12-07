using System;
using ApprovalWorkflow.Common.Api;
using ApprovalWorkflow.Common.Exceptions;
using ApprovalWorkflow.Common.Extensions;
using ApprovalWorkflow.Feature.User.Exception;
using ApprovalWorkflow.Infrastructure.Persistence;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApprovalWorkflow.Feature.User.GetCurrentUser;

public record CurrentUserGetQuery(
    Guid CurrentUserId
) : IRequest<CurrentUserGetResult>;

public record CurrentUserGetResult(
    Guid? Id,
    string? Email,
    string? DisplayName
);

public class CurrentUserGet(
    ISender sender
) : UserApi

{
    [ProducesResponseType<ApiResponse<CurrentUserGetResult>>(statusCode: StatusCodes.Status200OK)]
    [HttpGet("me")]
    public async Task<IActionResult> HandleAsync()
    {
        var result = await sender.Send(new CurrentUserGetQuery(
            CurrentUserId: User.GetCurrentUserId()
        ));

        var response = ApiResponse<CurrentUserGetResult>.Success(
            data: result,
            message: "success"
        );

        return Ok(response);
    }
}


public class Handler(
    AppDbContext dbContext
) : IRequestHandler<CurrentUserGetQuery, CurrentUserGetResult>

{
    public async Task<CurrentUserGetResult> Handle(CurrentUserGetQuery req, CancellationToken ct)
    {
        var empData = await dbContext.User.FirstOrDefaultAsync(
            t => t.Id == req.CurrentUserId
            ,ct
        )
        ?? throw new UserNotFoundException(
            reason: "User's Id not found or not existed"
        );

        var response = new CurrentUserGetResult(
            Id: empData.Id,
            Email: empData.Email,
            DisplayName: empData.DisplayName
        );

        return response;
    }    
}
