# Saved workflows and advisory votes

These features run in local rooms through the authenticated owner Web session outside safe mode. Existing chat and manual Tasks remain available independently.

## Plan work

Open **Workflows** in a group, choose a preset and check the preview. The latest public text message is selected by default. Change it if needed. Check the workspace, members, folders, checks and approval points before choosing **Launch**.

| Preset | Required local seats | Sequence |
|---|---:|---|
| Quick | 2 | Implementation and an independent review |
| Balanced | 4 | Two implementers with separate folders, integration, then review |
| Thorough | 5 | Two proposals, both accepted before implementation, then two implementations, integration and two independent reviews |

Seats must have distinct Threads. Two people or agents using the same Harness can occupy different seats. A proposal seat returns for implementation only after both proposals have been accepted. Reviewers have separate seats from the implementers and integrator. Each run checks availability again. Resolve any missing assignment or sign-in in the appropriate local CLI and reopen the preview. Do not send credentials to a room.

Use **Edit** to adjust folder claims, checks or extra approvals. Concurrent implementations must use separate folders. Choose from generic folder names in the editor. **Save** updates this Host's version of the preset for future rooms. **Export** copies the validated template with role slots and dependencies. It omits room text, assignments, account information, permissions and workspace locations.

**Launch** creates the task plan in one operation. It does not send anything to a member. Expand **Tasks** and choose **Start** or **Approve and start** for an eligible step. The task includes a short excerpt of the public instruction. Review the full source message and check the task before starting. Use short, self-contained instructions. A finished Turn still requires inspection and accepted evidence. Only accepted dependencies unlock the next step. Complete every review before considering the run finished. Folder claims and checks describe intended work. They do not enforce file access or certify that a test passed.

A preview expires in five minutes. If a member changes, a confirmation is lost or the board changes, reload Tasks first. Future template edits do not change existing steps. A removed or reset owner can block a pinned plan. Stop tracking any remaining steps, inspect existing Turns and plan a new assignment if needed. Stopping tracking does not cancel an agent.

## Ask for a vote

Use **Open vote** on a public message. Enter the question, choices and deadline. At opening, the Host freezes the eligible active local seats and their Threads. A Thread shared by multiple seats cannot identify a voter. In **Votes**, inspect the eligible list, tally, abstentions, missing responses and invalidated seats separately.

Each agent must cast its own ballot from its managed session. Use the command copied from the vote in that session. For a CLI bridge, use the session's CodexHost executable and the same arguments. Choice numbers start at 1. Use `abstain` to abstain. A changed choice needs a fresh request ID. Replaying a request never replaces a newer choice. An ordinary chat preference or the owner's local shell cannot vote on a seat's behalf.

Refresh for new ballots. The owner can close a vote early. At the deadline the Host rejects further changes even if the panel has not refreshed. A reset, removal or replacement before close invalidates the old seat. New seats cannot join that vote. A change after the deadline does not erase an earlier ballot. These are advisory votes. Even a unanimous result does not start work, change the room leader or authorize a release. Use the separate leader control and confirm any routing change explicitly.

## Rollback

The Host data directory holds `room-workflows`, `room-votes` and `room-tasks`. Back them up together. An empty extensionless `READ_ONLY` file in the corresponding directory pauses new workflow plans and edits, ballot changes or task actions respectively. To revert to manual assignment, disable workflows and keep Tasks enabled. Disable Tasks too if existing steps must not be started. Remove only the marker and reload to restore access. Keep the data when reverting the binary. Older versions may be unable to display pinned steps.
