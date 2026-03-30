'use client'

import Image from 'next/image'
import type { Recipe } from '@/types/recipe'

interface Props {
  recipe: Recipe
  isBookmarked: boolean
  onOpen: () => void
  onToggleBookmark: (e: React.MouseEvent) => void
}

function ClockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }}>
      <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="1.1" />
      <path d="M6.5 3.5v3l2 1.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill={filled ? '#EF9F27' : 'none'}>
      <path
        d="M4 2.5h10a1 1 0 0 1 1 1v11.5l-6-3.5-6 3.5V3.5a1 1 0 0 1 1-1z"
        stroke={filled ? '#EF9F27' : '#A89E8E'}
        strokeWidth="1.3"
      />
    </svg>
  )
}

const difficultyClass: Record<string, string> = {
  Easy: 'badge-easy',
  Medium: 'badge-medium',
  Hard: 'badge-hard',
}

export default function RecipeCard({ recipe, isBookmarked, onOpen, onToggleBookmark }: Props) {
  return (
    <article
      className="recipe-card"
      onClick={onOpen}
      style={{
        background: '#fff',
        border: '1px solid #E2DDD4',
        borderRadius: '14px',
        overflow: 'hidden',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        animation: 'fadeIn 0.35s ease forwards',
      }}
    >
      {/* Image area */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16/10',
          background: '#F0EDE6',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        {recipe.imageLoading && (
          <div className="skeleton" style={{ position: 'absolute', inset: 0 }} />
        )}
        {recipe.imageUrl && !recipe.imageLoading ? (
          <Image
            src={recipe.imageUrl}
            alt={recipe.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            style={{ objectFit: 'cover' }}
          />
        ) : !recipe.imageLoading ? (
          /* Placeholder when no image yet */
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="20" r="18" stroke="#C9C2B5" strokeWidth="1.2" />
              <path d="M13 20 Q20 12 27 20 Q20 28 13 20Z" stroke="#C9C2B5" strokeWidth="1.2" fill="none" />
              <circle cx="20" cy="20" r="3" fill="#C9C2B5" />
            </svg>
          </div>
        ) : null}

        {/* Bookmark button */}
        <button
          onClick={onToggleBookmark}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark recipe'}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: 'rgba(255,255,255,0.9)',
            border: 'none',
            borderRadius: '8px',
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            backdropFilter: 'blur(4px)',
            transition: 'background 0.15s',
          }}
        >
          <BookmarkIcon filled={isBookmarked} />
        </button>
      </div>

      {/* Card body */}
      <div style={{ padding: '1rem 1.1rem 1.1rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h2
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '17px',
            fontWeight: 500,
            margin: '0 0 6px',
            lineHeight: 1.3,
            color: '#1A1610',
          }}
        >
          {recipe.title}
        </h2>

        <p
          style={{
            fontSize: '13px',
            color: '#635A4E',
            margin: '0 0 14px',
            lineHeight: 1.6,
            flex: 1,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {recipe.description}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: '#857A6C', display: 'flex', alignItems: 'center' }}>
            <ClockIcon />
            {recipe.cookTime}
          </span>
          <span
            className={difficultyClass[recipe.difficulty] ?? 'badge-easy'}
            style={{
              fontSize: '11px',
              fontWeight: 600,
              padding: '3px 9px',
              borderRadius: '6px',
              letterSpacing: '0.02em',
            }}
          >
            {recipe.difficulty}
          </span>
        </div>
      </div>
    </article>
  )
}
