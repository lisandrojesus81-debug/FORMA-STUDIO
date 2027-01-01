# FORMA Studio

Premium digital creative studio.

## Project structure

- `02-WEBSITE/frontend` — Next.js application
- `03-BACKEND` — backend service documentation and scaffolding
- `04-DATABASE/migrations` — Supabase SQL migrations
- `01-BRAND`, `05-DESIGN`, `08-DOCUMENTATION` — brand and project documentation

## Run locally

1. Open `02-WEBSITE/frontend` in a terminal.
2. Copy `.env.example` to `.env.local` and fill in the required values.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open http://localhost:3000.

## Deploy to Vercel

Create a Vercel project connected to this GitHub repository and set **Root Directory** to `02-WEBSITE/frontend`.
Use the environment variables from `02-WEBSITE/frontend/.env.example` in Vercel Project Settings. Add the production domain to the Supabase Auth URL Configuration and allowed redirect URLs.

Never commit `.env.local`, service-role keys, email-provider keys, or other secrets.
