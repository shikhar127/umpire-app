# Umpire App

Minimal mobile-first web app to assess cricket umpiring law knowledge using static question banks based on official MCC Laws.

## Product

Umpire App helps users answer one question:

`See where you stand as an umpire and how well you know the laws of cricket.`

The app includes five levels:

- Gully Cricket
- Club Cricket
- State Level
- Franchise / League Level
- International Level

Each test draws 10 random questions from a single level, shows immediate correctness feedback, and stores the last score and unlocked progress in `localStorage`.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

This repo includes `.github/workflows/deploy.yml` for GitHub Pages. After pushing the repo to GitHub and enabling Pages in repository settings, pushes to `main` will deploy the site.

## Data

Question banks live in `public/data/questions/` and are loaded at runtime. Level metadata lives in `public/data/levels.json`.
