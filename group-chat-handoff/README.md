# Group Chat improvements available for adoption

24 December 2026 · Source review and handoff

**Could a contributor take one small feature forward?** The original author has limited availability for a port. [Draft #2578](https://github.com/BytePioneer-AI/codex-host/pull/2578) provides code, tests and demonstrations. Each proposal can be discussed independently. The most self-contained starting point is **Next request** in Activity.

## What a user should be able to do

| Proposal | Existing surface to reuse | Essential safeguard |
|---|---|---|
| Find the pending request under a busy parent | [Activity](https://github.com/BytePioneer-AI/codex-host/pull/2353) and [group interaction cards](https://github.com/BytePioneer-AI/codex-host/pull/2530) | Focus only. A held key or a late reply cannot approve anything. |
| Preview separate worktrees for multiple agents | [Single-chat selector](https://github.com/BytePioneer-AI/codex-host/pull/2660) and [storage settings](https://github.com/BytePioneer-AI/codex-host/pull/2735) | Show assignments, excluded local changes, execution permissions and destinations before explicit confirmation. |
| Recover a room task after interruption | [Group member view](https://github.com/BytePioneer-AI/codex-host/pull/2608) and [watch handoff](https://github.com/BytePioneer-AI/codex-host/pull/2482) | Never infer success from another Turn. Keep an unknown attempt visible even if the user accepts the deliverable manually. |
| Send selected diff lines to their recorded owner | Git workbench and a recorded task assignment | Reject ambiguity and expired confirmations. Preserve receipts after navigation. |
| Reuse a plan or hold an advisory vote | Existing roles, message actions and room membership | Revalidate assignments each run. Neither a vote nor a scheduled post grants permission to act. |

## Code and evidence

The [competitor summary](competitor-summary.md) explains which ideas informed the proposals and which capabilities upstream already provides. The examples are evaluation targets. No head-to-head usability study was performed.

- [Current draft source](https://github.com/Maxx444/codex-host/tree/3e9b04a481461b4251eaac7e65c4d26408f6de73) and [four UI demonstrations](https://github.com/Maxx444/codex-host/tree/3e9b04a481461b4251eaac7e65c4d26408f6de73/docs/imgs/waves-0-2) cover the first four proposals. This revision includes six follow-up fixes absent from [fork main at the time of review](https://github.com/Maxx444/codex-host/commit/f8c4e01643a7f883361179de2b719fa74585ba24). Use the pinned draft when studying recovery.
- [Code map](code/README.md) distinguishes the draft from the older workflow and voting prototype. The prototype has no user acceptance. Its ballots require a managed session to submit a CLI command. In-room ballots are a proposed improvement.
- Earlier focused tests covered concurrent dispatch, lost receipts, expired feedback and interrupted writes. The last two affected suites passed 35 cases. An earlier isolated trial ran a two-seat Quick plan and an advisory vote. None of those checks establish compatibility with current upstream. No production rollout or comparative speed claim is proposed.

## Integration findings

A scratch merge simulation of the draft against [upstream 068467be5](https://github.com/BytePioneer-AI/codex-host/commit/068467be5083cc195d0f83b957e1fad1968b03c7) identified **18 conflicting files**. Three locale files accounted for most conflicting lines. The other areas were six group and Activity files, four Host files and five gateway, contract, test or documentation files. Recheck against current main before porting.

1. Cover both [CLI and UI roster changes](https://github.com/BytePioneer-AI/codex-host/blob/068467be5083cc195d0f83b957e1fad1968b03c7/packages/host-runtime/src/group-room-host.ts#L2223-L2440). Coordinate recipient protection on the [shared lock map](https://github.com/BytePioneer-AI/codex-host/blob/068467be5083cc195d0f83b957e1fad1968b03c7/packages/host-runtime/src/group-room-locks.ts#L15-L22). Ordinary messages and room memory should stay responsive while a send is pending.
2. Use the virtual timeline to reveal off-screen task sources. Move strings to current JSON catalogs. Check key parity, translated placeholders, keyboard use and narrow layouts. Keep large modules within existing file-size limits.
3. Use one worktree selector. Verify the configured root and write availability before starting. Preserve permission mode and exact working folder when matching receipts. The reference needs hard links in the Host data directory. Report folders removed by upstream cleanup.
4. Keep actions local-owner only where required. A [scheduled group message](https://github.com/BytePioneer-AI/codex-host/blob/068467be5083cc195d0f83b957e1fad1968b03c7/docs/architecture/schedules.md) can have a user sender type. Only an explicit authenticated action can approve a step. No automation should turn chat text into a ballot or a launch.

Before release, verify the port with CI, a native Desktop trial, older peers, two live clients, forced interruption, secondary storage and rollback. Preserve private replies, mentions, memory, leader controls, stop and handoff behavior. The existing [Git worktree inventory](https://github.com/BytePioneer-AI/codex-host/pull/2665) already covers listing and cleanup. A second inventory and unattended setup are outside this proposal.
