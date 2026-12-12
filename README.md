# CineVerse

A cinematic movie discovery and licensed-classics streaming frontend built with Angular and deployed on Vercel.

## Stack
- Angular 20 standalone application
- Vercel serverless API routes
- TMDB for movie metadata (you provide the API key)
- Internet Archive metadata for archive catalogue discovery

## Run locally
```bash
npm install
npm start
```

Open http://localhost:4200.

## Configure TMDB
In Vercel Project Settings → Environment Variables, add:
- Name: `TMDB_API_KEY`
- Value: your TMDB v3 API key

Then redeploy. Do not put the key in Angular files or commit it to GitHub.

For local development, create `.env.local` with `TMDB_API_KEY=your_key`.

## Important
TMDB provides metadata, not movie streams. Archive items are not automatically public domain; check the rights/license for each film before enabling playback. CineVerse only exposes available archive video files and links to the source item.
