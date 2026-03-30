'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import type { Recipe } from '@/types/recipe'

interface Props {
  recipe: Recipe
  isBookmarked: boolean
  onClose: () => void
  onToggleBookmark: () => void
}

function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 5 }}>
      <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.1" />
      <path d="M7 4v3l2 1.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill={filled ? '#EF9F27' : 'none'}>
      <path d="M4 2.5h10a1 1 0 0 1 1 1v11.5l-6-3.5-6 3.5V3.5a1 1 0 0 1 1-1z"
        stroke={filled ? '#EF9F27' : '#A89E8E'} strokeWidth="1.3" />
    </svg>
  )
}

const difficultyClass: Record<string, string> = {
  Easy: 'badge-easy',
  Medium: 'badge-medium',
  Hard: 'badge-hard',
}

export default function RecipeModal({ recipe, isBookmarked, onClose, onToggleBookmark }: Props) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  // Prevent background scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(26, 22, 16, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          animation: 'slideUp 0.3s ease forwards',
        }}
      >
        {/* Hero image */}
        {recipe.imageUrl && (
          <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', borderRadius: '16px 16px 0 0', overflow: 'hidden' }}>
            <Image
              src={recipe.imageUrl}
              alt={recipe.title}
              fill
              sizes="680px"
              style={{ objectFit: 'cover' }}
              priority
            />
          </div>
        )}

        {/* Content */}
        <div style={{ padding: '1.5rem 1.75rem 2rem' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div style={{ flex: 1, paddingRight: '1rem' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '26px',
                  fontWeight: 500,
                  margin: '0 0 8px',
                  lineHeight: 1.25,
                  color: '#1A1610',
                }}
              >
                {recipe.title}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '13px', color: '#857A6C', display: 'flex', alignItems: 'center' }}>
                  <ClockIcon />
                  {recipe.cookTime}
                </span>
                <span
                  className={difficultyClass[recipe.difficulty] ?? 'badge-easy'}
                  style={{ fontSize: '12px', fontWeight: 600, padding: '3px 10px', borderRadius: '6px' }}
                >
                  {recipe.difficulty}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
              <button
                onClick={onToggleBookmark}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark recipe'}
                style={{
                  background: 'none',
                  border: '1px solid #E2DDD4',
                  borderRadius: '8px',
                  padding: '6px 8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <BookmarkIcon filled={isBookmarked} />
              </button>
              <button
                onClick={onClose}
                aria-label="Close"
                style={{
                  background: 'none',
                  border: '1px solid #E2DDD4',
                  borderRadius: '8px',
                  padding: '6px 10px',
                  cursor: 'pointer',
                  fontSize: '20px',
                  color: '#857A6C',
                  lineHeight: 1,
                  fontWeight: 300,
                }}
              >
                ×
              </button>
            </div>
          </div>

          {/* Description */}
          <p style={{ fontSize: '15px', color: '#463F35', lineHeight: 1.65, margin: '0 0 1.5rem' }}>
            {recipe.description}
          </p>

          {/* Divider */}
          <hr style={{ border: 'none', borderTop: '1px solid #E2DDD4', margin: '0 0 1.5rem' }} />

          {/* Ingredients */}
          <section style={{ marginBottom: '1.75rem' }}>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '16px',
                fontWeight: 500,
                margin: '0 0 12px',
                color: '#1A1610',
              }}
            >
              Ingredients
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {recipe.ingredients.map((ing, i) => (
                <span
                  key={i}
                  style={{
                    background: '#F9F8F5',
                    border: '1px solid #E2DDD4',
                    borderRadius: '8px',
                    padding: '5px 12px',
                    fontSize: '13px',
                    color: '#463F35',
                  }}
                >
                  {ing}
                </span>
              ))}
            </div>
          </section>

          {/* Instructions */}
          <section>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '16px',
                fontWeight: 500,
                margin: '0 0 14px',
                color: '#1A1610',
              }}
            >
              Instructions
            </h3>
            <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {recipe.instructions.map((step, i) => (
                <li
                  key={i}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    marginBottom: '16px',
                    alignItems: 'flex-start',
                  }}
                >
                  <span
                    style={{
                      minWidth: '26px',
                      height: '26px',
                      background: '#FAEEDA',
                      color: '#854F0B',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 600,
                      flexShrink: 0,
                      marginTop: '2px',
                    }}
                  >
                    {i + 1}
                  </span>
                  <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#1A1610', margin: 0 }}>
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  )
}
