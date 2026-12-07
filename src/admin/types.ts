export type AdminProductSize = {
    id: number
    size_id: number
    stock: number
    deleted_at: string | null
}

export type AdminProduct = {
    id: number
    name: string
    description: string
    price: number
    image: string
    category: number
    products_sizes: AdminProductSize[]
}

/** Stock por talla: clave = id de talla. 0 significa que la talla no se ofrece. */
export type StockBySize = Record<string, number>

export type ProductFormValues = {
    name: string
    description: string
    price: number
    image: string
    stock: StockBySize
}
