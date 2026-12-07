using System;
using System.Net;
using ApprovalWorkflow.Tests.Infrastructure;
using Microsoft.Extensions.Primitives;
using Microsoft.Net.Http.Headers;
using Renci.SshNet.Sftp;

namespace ApprovalWorkflow.Tests.Feature.AuthTest;

public class LogoutAuthTest : IClassFixture<WebAppFactory>
{
    private readonly HttpClient _client;
    public LogoutAuthTest(WebAppFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task ExecuteAsync()
    {

        var request = await _client.PostAsync(
            requestUri: "/api/v1/auth/logout",
            content: null
        );

        var responseData = await request.Content.ReadAsStringAsync();


        //assertion

        Assert.Empty(responseData);

        Assert.Equal(
            expected: HttpStatusCode.NoContent,
            actual: request.StatusCode
        );

        var setCookie = Assert.Single(
            request.Headers.GetValues("Set-Cookie")
        );

        Assert.True(
            SetCookieHeaderValue.TryParse(
                setCookie,
                out var cookie
            )
        );

        Assert.Equal(
            "access_token",
            cookie.Name.Value
        );

        Assert.Empty(cookie.Value.Value);

        Assert.Equal(
            "/",
            cookie.Path.Value
        );

        Assert.True(
            cookie.Expires.Value < DateTimeOffset.UtcNow
        );

        Assert.True(cookie.HttpOnly);
        Assert.True(cookie.Secure);
    }

}
