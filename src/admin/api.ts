import { supabase } from '../api/supabaseClient'
import { categories } from '../data/categories'
import type { AdminProduct, ProductFormValues, StockBySize } from './types'

const BUCKET = 'products'
const CATEGORY_ID = Number(categories[0].id)

export async function isCurrentUserAdmin(): Promise<boolean> {
    const { data, error } = await supabase.rpc('is_admin')
    if (error) throw error
    return data === true
}

export async function fetchAdminProducts(): Promise<AdminProduct[]> {
    const { data, error } = await supabase
        .from('products')
        .select('id, name, description, price, image, category, products_sizes (id, size_id, stock, deleted_at)')
        .eq('category', CATEGORY_ID)
        .is('deleted_at', null)
        .order('id', { ascending: false })
        .returns<AdminProduct[]>()

    if (error) throw error
    return data ?? []
}

/** Stock activo por talla (ignora filas con borrado suave). */
export function activeStock(product: AdminProduct): StockBySize {
    return Object.fromEntries(
        product.products_sizes
            .filter((row) => row.deleted_at === null)
            .map((row) => [String(row.size_id), row.stock])
    )
}

export async function saveProduct(values: ProductFormValues, productId?: number): Promise<number> {
    const fields = {
        name: values.name.trim(),
        description: values.description.trim(),
        price: values.price,
        image: values.image,
        category: CATEGORY_ID,
    }

    let id = productId
    if (id) {
        const { error } = await supabase
            .from('products')
            .update({ ...fields, updated_at: new Date().toISOString() })
            .eq('id', id)
        if (error) throw error
    } else {
        const { data, error } = await supabase
            .from('products')
            .insert(fields)
            .select('id')
            .single()
        if (error) throw error
        id = data.id as number
    }

    await saveStock(id!, values.stock)
    return id!
}

/**
 * Sincroniza products_sizes con el stock del formulario:
 * stock > 0 crea o reactiva la talla; stock 0 la da de baja (borrado suave).
 */
export async function saveStock(productId: number, stock: StockBySize): Promise<void> {
    const { data: rows, error } = await supabase
        .from('products_sizes')
        .select('id, size_id, stock, deleted_at')
        .eq('product_id', productId)
    if (error) throw error

    const now = new Date().toISOString()
    const existing = new Map((rows ?? []).map((row) => [String(row.size_id), row]))
    const inserts: { product_id: number; size_id: number; stock: number }[] = []
    const updates: PromiseLike<{ error: unknown }>[] = []

    for (const [sizeId, rawQty] of Object.entries(stock)) {
        const qty = Math.max(0, Math.floor(rawQty || 0))
        const row = existing.get(sizeId)

        if (!row) {
            if (qty > 0) inserts.push({ product_id: productId, size_id: Number(sizeId), stock: qty })
            continue
        }

        const deletedAt = qty > 0 ? null : row.deleted_at ?? now
        if (row.stock === qty && row.deleted_at === deletedAt) continue

        updates.push(
            supabase.from('products_sizes').update({ stock: qty, deleted_at: deletedAt }).eq('id', row.id)
        )
    }

    if (inserts.length) {
        const { error: insertError } = await supabase.from('products_sizes').insert(inserts)
        if (insertError) throw insertError
    }

    for (const result of await Promise.all(updates)) {
        if (result.error) throw result.error
    }
}

/** Borrado suave: el producto deja de mostrarse en la tienda pero conserva su historial. */
export async function deleteProduct(productId: number): Promise<void> {
    const { error } = await supabase
        .from('products')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', productId)
    if (error) throw error
}

export async function uploadProductImage(file: Blob, name: string): Promise<string> {
    const slug = name
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'producto'
    const path = `${Date.now()}-${slug}.webp`

    const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { contentType: 'image/webp', cacheControl: '31536000' })
    if (error) throw error

    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
