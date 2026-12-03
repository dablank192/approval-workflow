using System;
using System.Net;
using System.Net.Http.Json;
using ApprovalWorkflow.Common.Api;
using ApprovalWorkflow.Feature.User.GetUser;
using ApprovalWorkflow.Infrastructure.Authentication;
using ApprovalWorkflow.Infrastructure.Persistence;
using ApprovalWorkflow.Infrastructure.Persistence.Entities;
using ApprovalWorkflow.Tests.Infrastructure;
using Microsoft.Extensions.DependencyInjection;

namespace ApprovalWorkflow.Tests.Feature.UserTest;

public class UserGetTest : IClassFixture<WebAppFactory>
{
    private readonly HttpClient _client;
    private readonly WebAppFactory _factory;

    public UserGetTest(WebAppFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task ExecuteAsync()
    {
        //given
        await using var scope = _factory.Services.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var jwtGenerator = scope.ServiceProvider.GetRequiredService<IJwtgenerator>();

        var newUser = new User
        {
            Email = "owner@email.com",
            Password = "test123",
            DisplayName = "owner"
        };

        var lookupUser = new User
        {
            Email = "example@email.com",
            Password = "test123",
            DisplayName = "tester1"
        };
        dbContext.User.AddRange(newUser, lookupUser);

        var newWp = new WorkSpace
        {
            Name = "test workspace",
            CreatedBy = newUser.Id
        };
        dbContext.WorkSpace.Add(newWp);

        var newWpMember = new WorkSpaceMember
        {
            UserId = newUser.Id,
            WorkSpaceId = newWp.Id,
            Roles = MemberRoles.Owner,
            Status = MemberStatus.Active
        };

        var lookupWpMember = new WorkSpaceMember
        {
            UserId = lookupUser.Id,
            WorkSpaceId = newWp.Id,
            Roles = MemberRoles.Member,
            Status = MemberStatus.Active
        };
        dbContext.WorkSpaceMember.AddRange(newWpMember, lookupWpMember);

        await dbContext.SaveChangesAsync();

        var accessToken = jwtGenerator.GenerateToken(userId: newUser.Id);

        _client.DefaultRequestHeaders.Add(
            name: "Cookie",
            value: $"access_token={accessToken}"
        );

        //When
        var response = await _client.GetAsync(
            requestUri: $"/api/v1/user/lookup?WorkspaceId={newWp.Id}&UserId={lookupUser.Id}"
        );

        //Then
        Assert.NotNull(response);
        Assert.Equal(
            expected: HttpStatusCode.OK,
            actual: response.StatusCode
        );

        var responseData = await response.Content.ReadFromJsonAsync<ApiResponse<UserGetResult>>();

        Assert.NotNull(responseData);
        Assert.NotNull(responseData.Data);

        Assert.Equal(
            expected: lookupUser.Id,
            actual: responseData.Data.UserId
        );

        Assert.Equal(
            expected: lookupUser.DisplayName,
            actual: responseData.Data.DisplayName
        );

        Assert.Equal(
            expected: lookupUser.Email,
            actual: responseData.Data.Email
        );

        Assert.True(responseData.Data.IsWorkspaceMember);
    }
}
