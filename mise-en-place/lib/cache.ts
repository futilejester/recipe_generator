import type { Recipe } from '@/types/recipe'

// Server-side in-memory cache.
// Resets on server restart — swap for Redis/Upstash in production.
const recipeCache = new Map<string, Recipe[]>()

export function cacheKey(ingredients: string[]): string {
  return [...ingredients]
    .map((i) => i.trim().toLowerCase())
    .sort()
    .join('|')
}

export function getCached(ingredients: string[]): Recipe[] | null {
  return recipeCache.get(cacheKey(ingredients)) ?? null
}

export function setCached(ingredients: string[], recipes: Recipe[]): void {
  recipeCache.set(cacheKey(ingredients), recipes)
}
