# Mise en Place — AI Recipe Assistant

An AI-powered recipe suggestion app built with Next.js 14, the Anthropic API, and DALL-E 3.

## Features

- **Ingredient tag input** — add ingredients one at a time with Enter or comma
- **AI recipe generation** — Claude generates exactly 4 structured recipes from your ingredients
- **AI food photography** — DALL-E 3 generates a realistic image of each finished dish
- **Recipe detail modal** — full ingredient list and numbered step-by-step instructions
- **Bookmark recipes** — saved to `localStorage`, persistent across sessions
- **Response caching** — same ingredient combo never triggers a second API call
- **Server-side API keys** — keys live in `.env.local`, never exposed to the browser

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Recipe AI | Anthropic Claude (claude-opus-4-5) |
| Image AI | OpenAI DALL-E 3 |
| Persistence | localStorage (bookmarks) + in-memory Map (recipe cache) |

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy the example env file:

```bash
cp .env.local.example .env.local
```

Then open `.env.local` and fill in your API keys:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

- **Anthropic key**: https://console.anthropic.com/
- **OpenAI key**: https://platform.openai.com/api-keys

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project structure

```
mise-en-place/
├── app/
│   ├── api/
│   │   ├── recipes/route.ts   # POST — generates 4 recipes via Claude
│   │   └── image/route.ts     # POST — generates food image via DALL-E 3
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx               # Main app page
├── components/
│   ├── IngredientInput.tsx    # Tag-based ingredient input
│   ├── RecipeCard.tsx         # Recipe card with image + bookmark
│   └── RecipeModal.tsx        # Full recipe detail modal
├── lib/
│   └── cache.ts               # Server-side in-memory recipe cache
├── types/
│   └── recipe.ts              # TypeScript types
└── .env.local.example         # Environment variable template
```

## API routes

### `POST /api/recipes`

Accepts `{ ingredients: string[] }`, returns `{ recipes: Recipe[], fromCache?: boolean }`.

Calls Claude with a strict JSON system prompt. Responses are cached server-side — the same ingredient combination (in any order) never triggers a second Claude call.

### `POST /api/image`

Accepts `{ title: string, description: string }`, returns `{ imageUrl: string }`.

Calls DALL-E 3 with a food-photography prompt. Images are generated in parallel after recipes load.

## Deploying to Vercel

```bash
npm install -g vercel
vercel
```

Set `ANTHROPIC_API_KEY` and `OPENAI_API_KEY` in your Vercel project's Environment Variables dashboard.

> **Note**: The server-side recipe cache resets on each serverless function cold start. For production, consider replacing the in-memory `Map` in `lib/cache.ts` with Redis (e.g. Upstash).

## Potential improvements

- [ ] DALL-E image caching (store URLs alongside recipe cache)
- [ ] Dietary filter tags (vegetarian, gluten-free, etc.)
- [ ] Serve size / scaling
- [ ] Print-friendly recipe view
- [ ] Share recipe via URL
- [ ] Redis-backed cache for production
