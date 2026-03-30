export interface Recipe {
  id: string
  title: string
  description: string
  cookTime: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  ingredients: string[]
  instructions: string[]
  imageUrl?: string
  imageLoading?: boolean
}

export interface RecipesApiResponse {
  recipes: Recipe[]
  error?: string
}

export interface ImageApiResponse {
  imageUrl: string
  error?: string
}
