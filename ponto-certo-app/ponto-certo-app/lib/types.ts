export type UserType = "cliente" | "vendedor"

export interface User {
  id: string
  name: string
  email: string
  phone: string
  user_type: UserType
  business_name?: string
  category?: string
  profile_photo?: string
  is_active: boolean
  created_at: string
}

export interface Product {
  id: string
  vendedor_id: string
  name: string
  description: string
  price: number
  photo?: string
  is_available: boolean
  created_at: string
}

export interface Location {
  vendedor_id: string
  latitude: number
  longitude: number
  updated_at: string
}

export interface VendedorWithLocation extends User {
  location?: Location
  distance?: number
}
