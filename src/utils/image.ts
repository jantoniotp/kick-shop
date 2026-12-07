/**
 * Las imágenes antiguas se guardan como nombre de archivo en /public/img (sin extensión);
 * las nuevas, subidas desde el backoffice, como URL pública de Supabase Storage.
 */
export function productImageUrl(image: string): string {
    return /^https?:\/\//.test(image) ? image : `/img/${image}.webp`
}
