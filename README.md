# tech-demos

A weekday tech-demos playground fed by Alicia's X bookmarks.

One self-contained app per pick lives under `apps/<slug>/`. From that directory:

```bash
bun install && bun run dev
```

## Live demos

Every statically buildable app deploys to GitHub Pages on push to `main`
(via `.github/workflows/pages.yml`):

- Index: <https://adahling.github.io/tech-demos/>
- Per demo: `https://adahling.github.io/tech-demos/<slug>/`

The repository's Pages source must be set to **GitHub Actions**
(Settings → Pages → Build and deployment → Source).
