# Orchard Profile README Setup Guide

This repository powers `@applesauce-00`'s auto-updating GitHub Profile README with custom dark-teal SVG cards, an isometric **Apple Tree Contribution Orchard**, ranked languages, unified **Owner + Collaborator** project cards (including external repos like `Jomarnask/ClassroomReservation`), and a 52-week contribution calendar.

## 1. Push to your GitHub Profile Repo

GitHub displays your profile README from a repository named **`applesauce-00/applesauce-00`** (matching your username).

1. Create a public repository on GitHub named **`applesauce-00`** under `@applesauce-00`.
2. Push all files from this folder to the `main` branch of `https://github.com/applesauce-00/applesauce-00`.

## 2. Add `GH_STATS_TOKEN` Secret (Required for Collaborator & Private Stats)

The default `GITHUB_TOKEN` inside GitHub Actions is scoped only to the `applesauce-00/applesauce-00` repository, so it cannot read your commits in external or private collaborator repos like `Jomarnask/ClassroomReservation`.

1. Go to **GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)** (recommended for cross-repo GraphQL contributions).
2. Click **Generate new token (classic)** and select:
   - `read:user`
   - `repo` (needed if `Jomarnask/ClassroomReservation` or other collaborator repos are private; if you only want public repos, `public_repo` + `read:user` is enough).
3. Copy the token, then open **`applesauce-00/applesauce-00` → Settings → Secrets and variables → Actions → New repository secret**.
4. Name the secret **`GH_STATS_TOKEN`** and paste your token.

## 3. Run the Live Sync

1. Open the **Actions** tab in `applesauce-00/applesauce-00`.
2. Select **Update Orchard Profile README** → **Run workflow**.
3. After ~10 seconds, all 5 SVGs in `assets/` and `README.md` will refresh with your live GitHub data, and the workflow will continue auto-updating every **6 hours**.

## 4. Customizing `config.json`

- **`tagline` / `bio` / `socials`**: Customize your Hero Banner text and footer links.
- **`featuredCollaboratorRepos`**: Repos like `Jomarnask/ClassroomReservation` are explicitly queried and boosted in the Top Projects grid.
- **`allowPrivateRepoNames`**: Private repos are excluded by name unless explicitly listed here (their commit counts and languages still contribute to totals if `includePrivateContributions` / `includePrivateLanguages` are `true`).

## Local Preview & Tests

```bash
# Generate preview SVGs using sample data (no GitHub token needed)
npm run generate:demo

# Generate using live GitHub data locally
GH_STATS_TOKEN=your_token_here npm run generate

# Run unit tests
npm test
```
