'use client'

import { useState, useCallback, useEffect } from 'react'
import IngredientInput from '@/components/IngredientInput'
import RecipeCard from '@/components/RecipeCard'
import RecipeModal from '@/components/RecipeModal'
import type { Recipe } from '@/types/recipe'

// Client-side ingredient→recipes cache (survives tab changes within session)
const clientCache = new Map<string, Recipe[]>()

function cacheKey(ingredients: string[]) {
  return [...ingredients].map((i) => i.trim().toLowerCase()).sort().join('|')
}

type Tab = 'suggest' | 'bookmarks'

export default function HomePage() {
  const [ingredients, setIngredients] = useState<string[]>([])
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [openRecipe, setOpenRecipe] = useState<Recipe | null>(null)
  const [tab, setTab] = useState<Tab>('suggest')
  const [bookmarks, setBookmarks] = useState<Recipe[]>([])

  // Load bookmarks from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('mep_bookmarks')
      if (stored) setBookmarks(JSON.parse(stored))
    } catch { /* ignore */ }
  }, [])

  const saveBookmarks = (next: Recipe[]) => {
    setBookmarks(next)
    localStorage.setItem('mep_bookmarks', JSON.stringify(next))
  }

  const isBookmarked = (id: string) => bookmarks.some((b) => b.id === id)

  const toggleBookmark = useCallback((recipe: Recipe, e?: React.MouseEvent) => {
    e?.stopPropagation()
    saveBookmarks(
      isBookmarked(recipe.id)
        ? bookmarks.filter((b) => b.id !== recipe.id)
        : [...bookmarks, recipe]
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookmarks])

  // Generate images for recipes in parallel
  const generateImages = async (loadedRecipes: Recipe[]) => {
    // Mark all as loading
    setRecipes((prev) =>
      prev.map((r) => {
        const match = loadedRecipes.find((lr) => lr.id === r.id)
        return match ? { ...r, imageLoading: true } : r
      })
    )

    await Promise.allSettled(
      loadedRecipes.map(async (recipe) => {
        try {
          const res = await fetch('/api/image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: recipe.title, description: recipe.description }),
          })
          const data = await res.json()
          if (data.imageUrl) {
            setRecipes((prev) =>
              prev.map((r) =>
                r.id === recipe.id
                  ? { ...r, imageUrl: data.imageUrl, imageLoading: false }
                  : r
              )
            )
          } else {
            setRecipes((prev) =>
              prev.map((r) =>
                r.id === recipe.id ? { ...r, imageLoading: false } : r
              )
            )
          }
        } catch {
          setRecipes((prev) =>
            prev.map((r) =>
              r.id === recipe.id ? { ...r, imageLoading: false } : r
            )
          )
        }
      })
    )
  }

  const suggestRecipes = async () => {
    if (!ingredients.length || loading) return
    const key = cacheKey(ingredients)

    // Check client cache first
    if (clientCache.has(key)) {
      setRecipes(clientCache.get(key)!)
      setTab('suggest')
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    setRecipes([])

    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients }),
      })

      const data = await res.json()

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate recipes')
      }

      const loadedRecipes: Recipe[] = data.recipes
      clientCache.set(key, loadedRecipes)
      setRecipes(loadedRecipes)
      setTab('suggest')

      // Generate images in parallel after recipes appear
      generateImages(loadedRecipes)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const displayRecipes = tab === 'bookmarks' ? bookmarks : recipes

  return (
    <div style={{ minHeight: '100vh', background: '#F9F8F5' }}>
      {/* Header */}
      <header
        style={{
          borderBottom: '1px solid #E2DDD4',
          background: '#fff',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            padding: '0 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '60px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '22px',
                fontWeight: 500,
                margin: 0,
                color: '#1A1610',
                fontStyle: 'italic',
              }}
            >
              Mise en Place
            </h1>
            <span style={{ fontSize: '12px', color: '#A89E8E', letterSpacing: '0.04em' }}>
              AI RECIPE ASSISTANT
            </span>
          </div>

          {/* Tabs */}
          <nav style={{ display: 'flex', gap: '4px' }}>
            {(['suggest', 'bookmarks'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  background: tab === t ? '#F0EDE6' : 'none',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 14px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: tab === t ? 500 : 400,
                  color: tab === t ? '#1A1610' : '#857A6C',
                  fontFamily: 'var(--font-sans)',
                  transition: 'background 0.15s, color 0.15s',
                }}
              >
                {t === 'bookmarks' ? `Saved (${bookmarks.length})` : 'Suggest recipes'}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>

        {/* Input section — only show on suggest tab */}
        {tab === 'suggest' && (
          <section
            style={{
              background: '#fff',
              border: '1px solid #E2DDD4',
              borderRadius: '16px',
              padding: '1.5rem',
              marginBottom: '2rem',
            }}
          >
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 500,
                color: '#635A4E',
                marginBottom: '8px',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              What&apos;s in your kitchen?
            </label>
            <IngredientInput
              ingredients={ingredients}
              onChange={setIngredients}
              disabled={loading}
            />
            <p style={{ fontSize: '12px', color: '#A89E8E', margin: '6px 0 16px' }}>
              Press Enter or comma after each ingredient. Backspace removes the last one.
            </p>
            <button
              onClick={suggestRecipes}
              disabled={!ingredients.length || loading}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                fontSize: '15px',
                fontWeight: 500,
                fontFamily: 'var(--font-sans)',
                cursor: ingredients.length && !loading ? 'pointer' : 'not-allowed',
                border: 'none',
                background: ingredients.length && !loading ? '#1A1610' : '#E2DDD4',
                color: ingredients.length && !loading ? '#F9F8F5' : '#A89E8E',
                transition: 'background 0.2s, color 0.2s, opacity 0.2s',
                letterSpacing: '0.01em',
              }}
            >
              {loading ? 'Finding recipes…' : 'Suggest recipes'}
            </button>
          </section>
        )}

        {/* Error */}
        {error && (
          <div
            style={{
              background: '#FAECE7',
              border: '1px solid #F5C4B3',
              borderRadius: '10px',
              padding: '12px 16px',
              marginBottom: '1.5rem',
              fontSize: '14px',
              color: '#993C1D',
            }}
          >
            {error}
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1rem',
            }}
          >
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  background: '#fff',
                  border: '1px solid #E2DDD4',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div className="skeleton" style={{ height: '180px', width: '100%' }} />
                <div style={{ padding: '1rem' }}>
                  <div className="skeleton" style={{ height: '18px', width: '65%', marginBottom: '10px', borderRadius: '4px' }} />
                  <div className="skeleton" style={{ height: '13px', width: '100%', marginBottom: '6px', borderRadius: '4px' }} />
                  <div className="skeleton" style={{ height: '13px', width: '80%', borderRadius: '4px' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recipe grid */}
        {!loading && displayRecipes.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1rem',
            }}
          >
            {displayRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isBookmarked={isBookmarked(recipe.id)}
                onOpen={() => setOpenRecipe(recipe)}
                onToggleBookmark={(e) => toggleBookmark(recipe, e)}
              />
            ))}
          </div>
        )}

        {/* Empty states */}
        {!loading && tab === 'suggest' && recipes.length === 0 && !error && (
          <div style={{ textAlign: 'center', padding: '5rem 1rem', color: '#A89E8E' }}>
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none" style={{ margin: '0 auto 16px', display: 'block' }}>
              <circle cx="28" cy="28" r="26" stroke="#C9C2B5" strokeWidth="1.2" />
              <path d="M18 28 Q28 16 38 28 Q28 40 18 28Z" stroke="#C9C2B5" strokeWidth="1.2" fill="none" />
              <circle cx="28" cy="28" r="4" fill="#C9C2B5" />
            </svg>
            <p style={{ fontSize: '16px', margin: '0 0 6px', fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}>
              Ready when you are
            </p>
            <p style={{ fontSize: '13px', margin: 0 }}>
              Add your ingredients above and hit &ldquo;Suggest recipes&rdquo;
            </p>
          </div>
        )}

        {!loading && tab === 'bookmarks' && bookmarks.length === 0 && (
          <div style={{ textAlign: 'center', padding: '5rem 1rem', color: '#A89E8E' }}>
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none" style={{ margin: '0 auto 16px', display: 'block' }}>
              <path d="M16 8h24a2 2 0 0 1 2 2v36l-14-8-14 8V10a2 2 0 0 1 2-2z" stroke="#C9C2B5" strokeWidth="1.2" fill="none" />
            </svg>
            <p style={{ fontSize: '16px', margin: '0 0 6px', fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}>
              No saved recipes yet
            </p>
            <p style={{ fontSize: '13px', margin: 0 }}>
              Bookmark a recipe to find it here
            </p>
          </div>
        )}
      </main>

      {/* Recipe modal */}
      {openRecipe && (
        <RecipeModal
          recipe={openRecipe}
          isBookmarked={isBookmarked(openRecipe.id)}
          onClose={() => setOpenRecipe(null)}
          onToggleBookmark={() => toggleBookmark(openRecipe)}
        />
      )}
    </div>
  )
}
