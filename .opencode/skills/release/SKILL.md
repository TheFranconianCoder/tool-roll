---
name: Release
description: Cut and publish a source-only GitHub release for tool-roll — preflight the branch, write the release notes, and create the tag plus release with gh.
---

# Release tool-roll

Publish a new GitHub release from `main`. Tool Roll is a source-only Svelte package consumed directly
from GitHub, so the release has no binary assets: GitHub's generated source archives are the
artifacts and the tag is what consumers pin in `package.json` / `pnpm add github:...#vX.Y.Z`.
**Nothing is committed and no tag is moved.**

## Preconditions

- `mise install` has run in the repository (Node, pnpm, GitHub CLI).
- `gh auth login` has been done for `github.com`.
- The working tree is clean and `main` is level with `origin/main`.
- `package.json` `version` matches the release version.

## Steps

### 1. Inspect

From the repository root:

```bash
.opencode/skills/release/scripts/preflight.sh
.opencode/skills/release/scripts/changes.sh
```

`preflight.sh` reports branch, tree, authentication and the last tag; the remote tag check goes
through the `gh` API, so it does not depend on the Git transport. It exits non-zero and names what
is missing. `changes.sh` prints the commit range since the last tag and the commit subjects.

Before publishing, run the checks:

```bash
pnpm check
pnpm build
```

If `preflight.sh` fails, fix the cause (push, commit, `gh auth login`, bump `package.json`) or stop
and tell the user — never work around it.

### 2. Choose the version

Ask the user for `MAJOR.MINOR.PATCH` unless they already gave one. If they did not, propose one from
the commit subjects (Conventional Commits): a breaking change → major, any `feat` → minor, otherwise
patch. State the proposal; do not publish a version the user has not confirmed.

The first release is `0.1.0`. Mark `0.x` releases with `--prerelease`, following the studio
convention.

### 3. Write the notes

Create the directory and write exactly two files:

- `.release/title.txt` — one line, the release title. No version prefix, no period, no Markdown.
- `.release/notes.md` — the release description in Markdown.

Rules:

1. **Title**: catchy but professional. No slang, no exclamation marks, no exaggeration.
2. **Description**: group the changes into categories — `Features`, `Fixes`, `Refactoring`,
   `Performance`, `Documentation` — and keep only the categories that apply. A first release may
   also carry a short **Known limitations** section.
3. **Content only.** No diff links, no commit hashes, no "see the full changelog", no thank-you filler.
4. **Do not invent changes.** Every bullet must come from the commit subjects you read in step 1.
5. **English.** All repository artifacts are English.
6. **User-facing.** Say what changed for the reader of the library or demo, not which internal file
   was touched.

Show the title and the notes to the user before publishing when the user asked to review them; a
plain "release it" authorizes step 4.

### 4. Publish

```bash
.opencode/skills/release/scripts/release.sh 0.1.0 --prerelease
```

The script re-runs the preflight, validates the package version, reads the pending notes, and runs
`gh release create vX.Y.Z` with the tag pointing at `HEAD` (using GitHub's generated source
archives as the release artifacts). On success it deletes `.release/` and mirrors the tag locally;
on failure it keeps the notes so the same version can be retried.

There are **no GitHub workflows for releases**: the release is published from the developer machine.
The Pages workflow is separate and deploys the demo on pushes to `main`.

### 5. Verify

```bash
gh release view v0.1.0
```

Report the release URL and confirm that `pnpm add github:TheFranconianCoder/tool-roll#v0.1.0`
resolves.

## Rules

- **Never commit or push.** A release tags the commit that is already on `origin/main`; if the work
  is not committed yet, say so and stop.
- **Never delete, move or re-create an existing tag.** The preflight refuses a tag that exists.
- **Never publish from a dirty tree or a feature branch.**
- If the user only wants the notes, stop after step 3.
