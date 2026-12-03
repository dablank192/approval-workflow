using System;

namespace ApprovalWorkflow.Feature.Auth.Exceptions;

public class DuplicateEmailException : System.Exception
{
    public string Reason {get;}

    public DuplicateEmailException(string reason) : base(
        message: "Email invalid or already existed"
    )
    {
        Reason = reason;
    }
}
