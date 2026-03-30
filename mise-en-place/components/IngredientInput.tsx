'use client'

import { useState, useRef, KeyboardEvent } from 'react'

interface Props {
  ingredients: string[]
  onChange: (ingredients: string[]) => void
  disabled?: boolean
}

export default function IngredientInput({ ingredients, onChange, disabled }: Props) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const add = () => {
    const trimmed = value.trim().toLowerCase()
    if (trimmed && !ingredients.includes(trimmed)) {
      onChange([...ingredients, trimmed])
    }
    setValue('')
    inputRef.current?.focus()
  }

  const remove = (ing: string) => {
    onChange(ingredients.filter((i) => i !== ing))
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add()
    }
    if (e.key === 'Backspace' && !value && ingredients.length > 0) {
      onChange(ingredients.slice(0, -1))
    }
  }

  return (
    <div
      className="ingredient-input-wrapper"
      style={{
        border: '1.5px solid #C9C2B5',
        borderRadius: '12px',
        padding: '10px 14px',
        background: '#fff',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        alignItems: 'center',
        cursor: disabled ? 'not-allowed' : 'text',
        minHeight: '54px',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
      onClick={() => !disabled && inputRef.current?.focus()}
    >
      {ingredients.map((ing) => (
        <span
          key={ing}
          className="ingredient-tag"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            borderRadius: '8px',
            padding: '4px 10px',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          {ing}
          {!disabled && (
            <button
              onClick={(e) => { e.stopPropagation(); remove(ing) }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '0',
                color: '#BA7517',
                fontSize: '16px',
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
              }}
              aria-label={`Remove ${ing}`}
            >
              ×
            </button>
          )}
        </span>
      ))}

      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKey}
        onBlur={() => value.trim() && add()}
        disabled={disabled}
        placeholder={ingredients.length === 0 ? 'e.g. chicken, garlic, lemon…' : 'add more…'}
        style={{
          border: 'none',
          outline: 'none',
          background: 'transparent',
          fontSize: '14px',
          color: '#1A1610',
          flex: 1,
          minWidth: '160px',
          padding: '2px 0',
          fontFamily: 'var(--font-sans)',
          cursor: disabled ? 'not-allowed' : 'text',
        }}
      />
    </div>
  )
}
