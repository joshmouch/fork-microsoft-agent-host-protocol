// Port of the Swift ReducersTests "Dispatch Validation" cases. These exercise the
// SHIPPED production predicate `Reducers.IsClientDispatchable(StateAction)` — exactly
// like Swift's tests call its production `isClientDispatchable`. The canonical
// client-dispatchable set lives in production (`Reducers.ClientDispatchableActions`,
// mirroring Swift's `clientDispatchableActions`); there is intentionally no test-local
// copy of it here.
//
// The predicate derives each action's wire `type` by serializing a REAL StateAction
// through the REAL serializer and reading the emitted `type` field — exercising the
// generated union + serializer's [WireValue] mapping, not a hand-typed literal.
#nullable enable

using System.Collections.Generic;
using System.Linq;
using Microsoft.AgentHostProtocol;
using Xunit;

namespace Microsoft.AgentHostProtocol.Tests;

public sealed class NativeReducerTests
{
    private static ChatState ChatWithOpenRequest(bool withActiveTurn)
    {
        var state = new ChatState
        {
            Resource = "chat://c1",
            Title = "chat",
            ModifiedAt = "2024-01-01T00:00:00.000Z",
            Turns = new List<Turn>(),
            InputRequests = new List<ChatInputRequest>
            {
                new() { Id = "req-1", Message = "Proceed?" },
            },
        };
        if (withActiveTurn)
        {
            state.ActiveTurn = new ActiveTurn
            {
                Id = "turn-1",
                StartedAt = "2026-01-01T00:00:00.000Z",
                Message = new Message
                {
                    Text = "go",
                    Origin = new MessageOrigin { Kind = MessageKind.User },
                },
                ResponseParts = new List<ResponsePart>(),
            };
        }

        return state;
    }

    // #324: completing an input request while a turn is active projects the
    // resolved request into the active turn's transcript as an InputRequestResponsePart,
    // and removes it from the live InputRequests surface.
    [Fact]
    public void ChatInputCompleted_RecordsResolvedRequestInActiveTurn()
    {
        ChatState state = ChatWithOpenRequest(withActiveTurn: true);
        var action = new StateAction(new ChatInputCompletedAction
        {
            Type = ActionType.ChatInputCompleted,
            RequestId = "req-1",
            Response = ChatInputResponseKind.Decline,
        });

        ReduceOutcome outcome = Reducers.ApplyToChat(state, action);

        Assert.Equal(ReduceOutcome.Applied, outcome);
        Assert.Null(state.InputRequests);
        ResponsePart part = Assert.Single(state.ActiveTurn!.ResponseParts);
        var recorded = Assert.IsType<InputRequestResponsePart>(part.Value);
        Assert.Equal(ResponsePartKind.InputRequest, recorded.Kind);
        Assert.Equal(ChatInputResponseKind.Decline, recorded.Response);
        Assert.Equal("req-1", recorded.Request.Id);
    }

    // #324: an input request completed with no active turn (abandoned/backfill) is
    // removed from InputRequests but records no transcript part.
    [Fact]
    public void ChatInputCompleted_WithoutActiveTurn_RecordsNothing()
    {
        ChatState state = ChatWithOpenRequest(withActiveTurn: false);
        var action = new StateAction(new ChatInputCompletedAction
        {
            Type = ActionType.ChatInputCompleted,
            RequestId = "req-1",
            Response = ChatInputResponseKind.Accept,
        });

        ReduceOutcome outcome = Reducers.ApplyToChat(state, action);

        Assert.Equal(ReduceOutcome.Applied, outcome);
        Assert.Null(state.InputRequests);
        Assert.Null(state.ActiveTurn);
    }

    // #324: completing an unknown request id is a no-op — the live request survives
    // and nothing is recorded.
    [Fact]
    public void ChatInputCompleted_UnknownId_IsNoOp()
    {
        ChatState state = ChatWithOpenRequest(withActiveTurn: true);
        var action = new StateAction(new ChatInputCompletedAction
        {
            Type = ActionType.ChatInputCompleted,
            RequestId = "does-not-exist",
            Response = ChatInputResponseKind.Cancel,
        });

        ReduceOutcome outcome = Reducers.ApplyToChat(state, action);

        Assert.Equal(ReduceOutcome.NoOp, outcome);
        Assert.Single(state.InputRequests!);
        Assert.Empty(state.ActiveTurn!.ResponseParts);
    }

    // A: clientDispatchable true — a chat-channel action (chat/turnStarted) is dispatchable.
    [Fact]
    public void ClientDispatchable_TrueForUserChannelAction()
    {
        var action = new StateAction(new ChatTurnStartedAction
        {
            Type = ActionType.ChatTurnStarted,
            TurnId = "t1",
            StartedAt = "2026-01-01T00:00:00.000Z",
            // Message.Origin is a required (non-nullable) MessageOrigin — give it a
            // valid value so the action serializes.
            Message = new Message
            {
                Text = "hi",
                Origin = new MessageOrigin { Kind = MessageKind.User },
            },
        });
        Assert.True(Reducers.IsClientDispatchable(action));
    }

    // A: clientDispatchable false — a host-only action (session/ready) is NOT dispatchable.
    [Fact]
    public void ClientDispatchable_FalseForHostOnlyAction()
    {
        var action = new StateAction(new SessionReadyAction
        {
            Type = ActionType.SessionReady,
        });
        Assert.False(Reducers.IsClientDispatchable(action));
    }

    // AHP 0.5.0 (#264): chat/draftChanged is the new client-dispatchable action
    // (a client syncs its in-progress draft); chat/activityChanged is server-only.
    [Fact]
    public void ClientDispatchable_TrueForChatDraftChanged()
    {
        var action = new StateAction(new ChatDraftChangedAction
        {
            Type = ActionType.ChatDraftChanged,
            Draft = new Message
            {
                Text = "in progress…",
                Origin = new MessageOrigin { Kind = MessageKind.User },
            },
        });
        Assert.True(Reducers.IsClientDispatchable(action));
    }

    [Fact]
    public void ClientDispatchable_FalseForChatActivityChanged()
    {
        var action = new StateAction(new ChatActivityChangedAction
        {
            Type = ActionType.ChatActivityChanged,
            Activity = "running a tool",
        });
        Assert.False(Reducers.IsClientDispatchable(action));
    }

    // AHP 0.6.0 (#328): changeset/filesReviewChanged is the first client-dispatchable
    // changeset action — a reviewer toggles per-file review state directly through the
    // write-ahead reducer. Every other changeset/* action remains server-only.
    [Fact]
    public void ClientDispatchable_TrueForChangesetFilesReviewChanged()
    {
        var action = new StateAction(new ChangesetFilesReviewChangedAction
        {
            Type = ActionType.ChangesetFilesReviewChanged,
            Files = new List<string> { "a" },
            Reviewed = true,
        });
        Assert.True(Reducers.IsClientDispatchable(action));
    }

    [Fact]
    public void ClientDispatchable_FalseForChangesetFileSet()
    {
        var action = new StateAction(new ChangesetFileSetAction
        {
            Type = ActionType.ChangesetFileSet,
            File = new ChangesetFile { Id = "a", Edit = new FileEdit() },
        });
        Assert.False(Reducers.IsClientDispatchable(action));
    }
}
