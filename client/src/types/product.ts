export interface Product {
  name: string
  description: string
  price: number
  category: string
  age: number
  seller: string
  status: string
  images: string[]
  _id?: string
  aiReview?: AiReview
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
}

export interface AiReview {
  status: 'pending' | 'running' | 'done' | 'failed'
  decision?: 'approve' | 'reject' | 'needs_human'
  riskScore?: number
  flags?: string[]
  reasons?: string[]
  error?: string
}
