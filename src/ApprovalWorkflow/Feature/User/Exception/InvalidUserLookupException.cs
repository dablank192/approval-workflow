using System;

namespace ApprovalWorkflow.Feature.User.Exception;

public class InvalidUserLookupException : System.Exception
{
    public string Reason{get;}

    public InvalidUserLookupException(string reason) : base(
        message: "Invalid User Lookup"
    )
    {
        Reason = reason;
    }
}
