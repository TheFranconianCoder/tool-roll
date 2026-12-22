#!/usr/bin/env bash
# Publish a source-only tool-roll release for the current commit. Nothing is built or uploaded:
# GitHub's generated source archives are the artifacts. Never commits and never moves a tag.
# Expects .release/title.txt and .release/notes.md (written by the release skill) and deletes
# them on success.
# Usage: release.sh X.Y.Z [--prerelease]
set -euo pipefail

fail() {
    printf 'release: %s\n' "$*" >&2
    exit 1
}

version="${1:-}"
flag="${2:-}"
if [ -z "$version" ]; then
    printf 'usage: release.sh X.Y.Z [--prerelease]\n' >&2
    exit 2
fi
case "$flag" in
"" | --prerelease) ;;
*) fail "unknown flag '$flag' (expected --prerelease)" ;;
esac

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(git rev-parse --show-toplevel 2>/dev/null || true)"
if [ -z "$root" ]; then
    fail "not inside a git repository"
fi
cd "$root"

tag="v$version"
title_file="$root/.release/title.txt"
notes_file="$root/.release/notes.md"

[ -s "$title_file" ] || fail "missing or empty .release/title.txt (write it first, see SKILL.md step 3)"
[ -s "$notes_file" ] || fail "missing or empty .release/notes.md (write it first, see SKILL.md step 3)"

title="$(cat "$title_file")"
case "$title" in
*$'\n'*) fail ".release/title.txt must be a single line" ;;
esac

"$script_dir/preflight.sh" "$version"

MISE=()
if command -v mise >/dev/null 2>&1; then
    MISE=(mise x --)
fi

commit="$(git rev-parse HEAD)"
repo="$("${MISE[@]}" gh repo view --json nameWithOwner --jq .nameWithOwner)"

args=(release create "$tag" --repo "$repo" --target "$commit" --title "$tag: $title" --notes-file "$notes_file")
if [ "$flag" = "--prerelease" ]; then
    args+=(--prerelease)
fi

printf '==> gh %s\n' "${args[*]}"
"${MISE[@]}" gh "${args[@]}"

# The tag is created on GitHub by `gh release create --target`; mirror it locally so
# `git describe` and the changelog range keep working without a reachable git remote.
git tag "$tag" "$commit"

rm -rf "$root/.release"

url="$("${MISE[@]}" gh release view "$tag" --repo "$repo" --json url --jq .url)"
printf 'release %s published: %s\n' "$tag" "$url"
