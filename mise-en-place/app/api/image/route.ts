import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { title, description }: { title: string; description: string } = await req.json()

    if (!title) {
      return NextResponse.json({ error: 'Recipe title is required' }, { status: 400 })
    }

    const prompt = `Professional food photography of ${title}. ${description}. 
Shot on a rustic wooden table with natural side lighting. 
Overhead or 45-degree angle. Garnished and beautifully plated. 
Warm, appetising tones. High-resolution editorial food photography style. 
No text, no watermarks, no people.`

    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      style: 'natural',
    })

    const imageUrl = response.data?.[0]?.url
    if (!imageUrl) {
      throw new Error('No image URL in DALL-E response')
    }

    return NextResponse.json({ imageUrl })
  } catch (err) {
    console.error('[/api/image] Error:', err)
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    )
  }
}
