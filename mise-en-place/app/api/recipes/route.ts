import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { getCached, setCached } from '@/lib/cache'
import type { Recipe } from '@/types/recipe'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are a professional recipe assistant. Respond with ONLY valid JSON — no markdown fences, no preamble, no commentary.

Return exactly this structure:
{
  "recipes": [
    {
      "id": "unique-slug-string",
      "title": "Recipe Name",
      "description": "One or two sentence appetising description of the dish.",
      "cookTime": "25 mins",
      "difficulty": "Easy",
      "ingredients": [
        "200g chicken breast, diced",
        "3 cloves garlic, minced"
      ],
      "instructions": [
        "Heat a large pan over medium-high heat and add a splash of olive oil.",
        "Add the diced chicken and cook for 5–6 minutes until golden."
      ]
    }
  ]
}

Rules:
- Generate exactly 4 recipes
- difficulty must be one of: Easy, Medium, Hard
- cookTime should be realistic and specific (e.g. "35 mins", "1 hr 10 mins")
- ingredients should include quantities and preparation notes
- instructions should be clear, numbered steps written for a home cook
- Use the provided ingredients as the primary base; you may suggest a few pantry staples
- Make the recipes varied — different cuisines or cooking styles where possible`

export async function POST(req: NextRequest) {
  try {
    const { ingredients }: { ingredients: string[] } = await req.json()

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return NextResponse.json({ error: 'No ingredients provided' }, { status: 400 })
    }

    // Check server-side cache first
    const cached = getCached(ingredients)
    if (cached) {
      return NextResponse.json({ recipes: cached, fromCache: true })
    }

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `My available ingredients: ${ingredients.join(', ')}. Please suggest 4 recipes I can make.`,
        },
      ],
    })

    const text = message.content.find((b) => b.type === 'text')?.text ?? ''
    const clean = text.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean) as { recipes: Recipe[] }

    if (!parsed.recipes || !Array.isArray(parsed.recipes)) {
      throw new Error('Unexpected AI response shape')
    }

    // Store in server cache
    setCached(ingredients, parsed.recipes)

    return NextResponse.json({ recipes: parsed.recipes })
  } catch (err) {
    console.error('[/api/recipes] Error:', err)
    return NextResponse.json(
      { error: 'Failed to generate recipes. Please try again.' },
      { status: 500 }
    )
  }
}
