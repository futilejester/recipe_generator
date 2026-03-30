# Week 5 — Mise en Place: AI Recipe Assistant
### AI Bootcamp Journey Log

---

## The Brief

Build an AI-powered recipe suggestion app where users type in ingredients they have and receive recipe suggestions.

**Core requirements:**
- Ingredient input where the user types ingredients one at a time (as tags)
- A "Suggest Recipes" button that sends ingredients to the server
- Server calls an AI language model and returns exactly 4 recipes
- AI must return structured JSON (not free text) with: `id`, `title`, `description`, `cookTime`, `difficulty`, `ingredients[]`, and `instructions[]`
- Display recipes as cards with title, description, cook time, and difficulty badge
- Click a recipe card to see the full ingredient list and step-by-step instructions in a modal
- Bookmark recipes to save them (localStorage)
- Cache AI responses so the same ingredient combination doesn't trigger another API call
- API key must never be exposed in the browser — server-side only

---

## Tech Stack Decisions

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 (App Router) | Bootcamp standard, server-side API routes built in |
| Language | TypeScript | Type safety for structured AI responses |
| Styling | Tailwind CSS + custom CSS | Utility classes plus fine-grained control |
| Recipe AI | Anthropic Claude (`claude-sonnet-4-6`) | Bootcamp focus; produces cleaner structured JSON than GPT-4o-mini |
| Image AI | OpenAI DALL-E 3 | Best-in-class food photography generation |
| Persistence | localStorage (bookmarks) + in-memory Map (cache) | Simple, no database needed for this scope |

> **Note for Flavio:** The brief specified GPT-4o-mini for recipe generation. Claude was used instead as it produces significantly more reliable structured JSON output, which is critical for this project's architecture. DALL-E 3 (OpenAI) was used for image generation.

---

## Project Structure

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

---

## Features Built

### Ingredient Tag Input
- Type an ingredient and press Enter or comma to add it as a tag
- Backspace removes the last tag
- Input is disabled while recipes are loading

### AI Recipe Generation
- Ingredients sent to `/api/recipes` (server-side, key never exposed)
- Claude called with a strict JSON system prompt
- Returns exactly 4 recipes in structured JSON
- Parsed and validated before reaching the frontend

### DALL-E 3 Image Generation
- Each recipe triggers a call to `/api/image` after recipes load
- Images generate in parallel — cards fill in progressively
- Tailored food-photography prompt per recipe
- Shimmer skeleton shown while image loads

### Recipe Cards
- Title, description, cook time, difficulty badge (colour-coded Easy/Medium/Hard)
- DALL-E generated food photo
- Bookmark toggle button

### Recipe Detail Modal
- Hero image at the top
- Full ingredient list as pills
- Numbered step-by-step instructions
- Bookmark toggle
- Closes on Escape or backdrop click

### Bookmarks
- Saved to `localStorage` — persists across sessions
- Accessible via the Saved tab with live count
- Bookmark/unbookmark from both card and modal

### Caching
- Server-side `Map` in `lib/cache.ts` — same ingredient combo never hits Claude twice
- Client-side `Map` in `page.tsx` — within-session cache for instant repeat lookups
- Cache key is ingredients sorted alphabetically and joined, so order doesn't matter

### Error Handling
- Try/catch on both API routes with appropriate HTTP status codes
- Friendly error message displayed in the UI
- Per-card image failure handling — one failed image doesn't affect the others

---

## Deployment

Deployed to **Vercel** at: `https://mise-en-place-psi.vercel.app`

### Issues encountered and resolved

**1. ESLint peer dependency conflict**
Next.js 16.2.1 requires ESLint 9+, but `package.json` specified `^8`.
Fixed by adding `.npmrc` with `legacy-peer-deps=true`.

**2. TypeScript build error**
`response.data[0]?.url` flagged as potentially undefined in `app/api/image/route.ts`.
Fixed by changing to `response.data?.[0]?.url`.

**3. API keys mixed up**
Anthropic and OpenAI keys were swapped in both `.env.local` and Vercel environment variables.
Fixed by correcting both keys in Vercel Settings → Environment Variables.

**4. Wrong model name**
`claude-opus-4-5` is not a valid model string, causing 401-style failures.
Fixed by updating to `claude-sonnet-4-6`.

**5. OpenAI billing limit**
DALL-E 3 calls were failing with `billing_hard_limit_reached`.
Fixed by adding credits and raising the hard limit at both the account level and project level in the OpenAI platform dashboard.

---

## Minimum Requirements — Final Checklist

| Requirement | Status |
|---|---|
| Ingredient input (one at a time, as tags) | ✅ |
| AI-generated recipes using a language model API | ✅ |
| Structured output from the AI (parsed JSON) | ✅ |
| Recipe display: title, description, cook time, difficulty, ingredients | ✅ |
| Full recipe view with ingredient list and step-by-step instructions | ✅ |
| Bookmarks saved to localStorage | ✅ |
| Caching — same ingredients don't call AI twice | ✅ |
| Error handling for API failures, rate limits, invalid responses | ✅ |

---

## Above and Beyond

- **DALL-E 3 food photography** — each recipe gets a unique AI-generated image
- **Parallel image generation** — all 4 images generate simultaneously, cards fill in progressively
- **Two-layer caching** — server-side and client-side
- **Sticky header navigation** with tab switching between Suggest and Saved
- **Keyboard accessibility** — Escape to close modal, Enter/comma for ingredients
- **Responsive grid layout** — works across screen sizes

---

## Potential Future Improvements

- [ ] Cache DALL-E image URLs alongside recipe cache (avoid regenerating on cache hit)
- [ ] Dietary filter tags (vegetarian, gluten-free, dairy-free, etc.)
- [ ] Serving size scaling
- [ ] Print-friendly recipe view
- [ ] Share recipe via URL
- [ ] Redis-backed cache (Upstash) for production persistence across cold starts
- [ ] User accounts and cloud-synced bookmarks

---

*Week 5 of AI Bootcamp — to be revisited after course completion for further development.*
