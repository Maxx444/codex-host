# Source map

**Two separate histories. Do not stack the PR and prototype tracks.** The public PR is the preferred reference for all overlapping behavior. The older prototype is included to preserve the unpublished workflow and vote code.

## A · Upstream-facing draft

[PR #2578](https://github.com/BytePioneer-AI/codex-host/pull/2578) contains eight commits from [upstream 3eee71973](https://github.com/BytePioneer-AI/codex-host/commit/3eee71973f79951cb4f52fd32d1f08b188d51675) through [fork 3e9b04a48](https://github.com/Maxx444/codex-host/commit/3e9b04a481461b4251eaac7e65c4d26408f6de73).

[PR-2578.patch](PR-2578.patch) is the cumulative 95-path Git diff, including tests and the public demo images. It includes all six follow-up review commits. [Fork main at f8c4e016](https://github.com/Maxx444/codex-host/commit/f8c4e01643a7f883361179de2b719fa74585ba24) contains the earlier feature contribution but lacks those six fixes. The [incremental comparison](https://github.com/Maxx444/codex-host/compare/ae5e6c882...3e9b04a481461b4251eaac7e65c4d26408f6de73) isolates the corrections.

Port selected behavior to a fresh branch after checking upstream. The December 24 scratch merge against [068467be5](https://github.com/BytePioneer-AI/codex-host/commit/068467be5083cc195d0f83b957e1fad1968b03c7) conflicted in 18 files. Recheck current integration points first. Keep the roster guard across CLI and UI operations and shared Host instances. Use current virtual navigation and JSON locale catalogs.

## B · Historical prototype only

The exact historical base is [Maxx444 main 567190587](https://github.com/Maxx444/codex-host/commit/5671905875675e893c79af40b3c616f0c623cb7c). [Prototype-base.patch](Prototype-base.patch) contains the original 89-path Waves 0–2 delta against that base. [Workflow-and-vote-prototype.patch](Workflow-and-vote-prototype.patch) contains the 46-path Wave 3 delta against that intermediate state. It includes Host services, schemas, CLI, Web controls and tests. See the [prototype guide](../evidence/Workflow-and-vote-guide.md).

These older files predate the PR fixes. Eleven prototype paths overlap later corrections. Preserve the corrected access, concurrency and recovery rules when evaluating the new behavior. Do not run this old stack on a live profile. No code is proposed for automatic merging or release.
