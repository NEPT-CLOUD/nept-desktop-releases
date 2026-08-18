# Nept Desktop Releases

Public release binaries, update metadata, and the GitHub Pages download site for Nept Desktop.

## Local development

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

`npm run build` creates the production static site in `dist/`. `npm test` verifies release-asset platform and architecture classification; `npm run lint` checks source quality.

## How releases are displayed

The site fetches `NEPT-CLOUD/nept-desktop-releases` through the unauthenticated public GitHub REST API in the visitor’s browser. The newest non-prerelease is featured first; all published releases, including prereleases, remain in the archive. Download buttons are generated from each release’s assets and grouped by macOS, Windows, Linux, or other files. When the browser supplies an OS and CPU architecture, the latest release also presents the most suitable installer; uncertain architectures remain manual choices rather than guesses.

If the API is unavailable or rate-limited, visitors get a direct link to the [GitHub release archive](https://github.com/NEPT-CLOUD/nept-desktop-releases/releases).

## Deployment

The [GitHub Pages workflow](.github/workflows/deploy-pages.yml) runs on pushes to `main` and manually through **Run workflow**. GitHub Pages uses the **GitHub Actions** source, and Vite’s base path is configured for this project site at `/nept-desktop-releases/`.
