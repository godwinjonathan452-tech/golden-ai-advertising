# Provenance

## Source

| Item | Value |
|---|---|
| Source repository | `godwinjonathan452-tech/golden-digital` |
| Source branch | `agent/advertising-studio-v1` |
| Source commit | `551dd3224e29c6097e60b6a9c90799a2cf6a5e9a` |
| Source parent | `22348ad09eaf56f997d4b418fc8be68e3b442466` |
| Source commit subject | Expand Advertising Studio v1.1 with video direction and intelligence |
| Source availability | Local workspace only; the branch was not present on the GitHub remote |

The original GOLDEN DIGITAL repository was not modified.

## Filtered history

The independent repository was created from a local clone and a history filter that retained only:

- `site/studio.html`
- `site/studio.css`
- `site/studio-data.js`
- `site/studio-copy.js`
- `site/studio-intel.js`
- `site/studio-render.js`
- `site/studio-app.js`
- `tests/check_studio.js`
- `docs/ADVERTISING_STUDIO_AUDIT_V1_1.md`

The filter preserved the two studio commits:

| Rewritten commit | Original commit | Subject |
|---|---|---|
| `1817bd2` | `22348ad` | Add GOLDEN AI Advertising Studio v1.0 |
| `cd46260` | `551dd32` | Expand Advertising Studio v1.1 with video direction and intelligence |

The v1.2 application shell is a new commit on top of that filtered history.

## Transfer method

1. Clone the local source repository.
2. Check out `agent/advertising-studio-v1`.
3. Filter the history to the studio files and the inherited audit.
4. Rename the filtered branch to `main`.
5. Point `origin` at `godwinjonathan452-tech/golden-ai-advertising`.
6. Build the independent shell and documentation.
7. Commit locally. Do not push.

## Integrity

- The original studio files are the implementation source, not a re-creation.
- The inherited engine test still reads the real `site/studio-*.js` files at run time.
- No source file was deleted from the original repository.
- No destination push has been performed.
