import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import { heelSizes } from '../data/sizes'
import { productImageUrl } from '../utils/image'
import { activeStock, saveProduct, uploadProductImage } from './api'
import { toWebp } from './convertImage'
import type { AdminProduct, StockBySize } from './types'

type ProductFormProps = {
    product?: AdminProduct
    onCancel: () => void
    onSaved: (message: string) => void
}

const emptyStock = (): StockBySize => Object.fromEntries(heelSizes.map((s) => [s.id, 0]))

export function ProductForm({ product, onCancel, onSaved }: ProductFormProps) {
    const isEdit = Boolean(product)
    const [name, setName] = useState(product?.name ?? '')
    const [description, setDescription] = useState(product?.description ?? '')
    const [price, setPrice] = useState(product ? String(product.price) : '')
    const [stock, setStock] = useState<StockBySize>(() => ({ ...emptyStock(), ...(product ? activeStock(product) : {}) }))
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [preview, setPreview] = useState(product ? productImageUrl(product.image) : '')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!imageFile) return
        const url = URL.createObjectURL(imageFile)
        setPreview(url)
        return () => URL.revokeObjectURL(url)
    }, [imageFile])

    const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (!file.type.startsWith('image/')) {
            setError('El archivo debe ser una imagen')
            return
        }
        setError('')
        setImageFile(file)
    }

    const updateStock = (sizeId: string, value: string) => {
        const qty = Math.max(0, Math.floor(Number(value) || 0))
        setStock((current) => ({ ...current, [sizeId]: qty }))
    }

    const totalStock = Object.values(stock).reduce((sum, qty) => sum + qty, 0)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setError('')

        const priceValue = Number(price)
        if (!name.trim()) return setError('El nombre es obligatorio')
        if (!Number.isFinite(priceValue) || priceValue <= 0) return setError('El precio debe ser mayor a 0')
        if (!imageFile && !product) return setError('Sube una imagen del modelo')

        setSaving(true)
        try {
            const image = imageFile
                ? await uploadProductImage(await toWebp(imageFile), name)
                : product!.image

            await saveProduct({ name, description, price: priceValue, image, stock }, product?.id)
            onSaved(isEdit ? `"${name.trim()}" actualizado` : `"${name.trim()}" creado`)
        } catch (err) {
            console.error(err)
            setError('No se pudo guardar el modelo. Inténtalo de nuevo.')
            setSaving(false)
        }
    }

    return (
        <form className="admin-form" onSubmit={handleSubmit}>
            <div className="admin-pagehead">
                <div>
                    <button type="button" className="admin-back" onClick={onCancel}>← Volver</button>
                    <h1 className="admin-title">{isEdit ? 'Editar modelo' : 'Nuevo modelo'}</h1>
                </div>
            </div>

            <div className="admin-form__grid">
                <div className="admin-card">
                    <h2 className="admin-subtitle">Imagen</h2>
                    <label className="admin-dropzone">
                        {preview ? <img src={preview} alt="Vista previa" /> : <span>Haz clic para elegir una imagen</span>}
                        <input type="file" accept="image/*" onChange={handleImage} hidden />
                    </label>
                    <p className="admin-hint">Se convierte a WebP y se ajusta a 1200 px automáticamente.</p>
                </div>

                <div className="admin-card">
                    <h2 className="admin-subtitle">Datos</h2>
                    <label className="admin-field">
                        <span>Nombre</span>
                        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required />
                    </label>
                    <label className="admin-field">
                        <span>Descripción</span>
                        <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
                    </label>
                    <label className="admin-field admin-field--short">
                        <span>Precio (MXN)</span>
                        <input type="number" min="1" step="1" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} required />
                    </label>
                </div>

                <div className="admin-card admin-form__full">
                    <div className="admin-pagehead admin-pagehead--tight">
                        <h2 className="admin-subtitle">Stock por talla</h2>
                        <span className="admin-muted">{totalStock} piezas en total</span>
                    </div>
                    <p className="admin-hint">Deja en 0 las tallas que no se ofrecen; no aparecerán en la tienda.</p>
                    <div className="admin-stock-grid">
                        {heelSizes.map((size) => (
                            <div key={size.id} className={`admin-stock-input ${stock[size.id] > 0 ? 'is-active' : ''}`}>
                                <label htmlFor={`stock-${size.id}`}>{size.name}</label>
                                <div className="admin-stepper">
                                    <button
                                        type="button"
                                        aria-label={`Restar una pieza a talla ${size.name}`}
                                        onClick={() => updateStock(size.id, String(stock[size.id] - 1))}
                                        disabled={stock[size.id] === 0}
                                    >
                                        −
                                    </button>
                                    <input
                                        id={`stock-${size.id}`}
                                        type="number"
                                        min="0"
                                        step="1"
                                        inputMode="numeric"
                                        value={stock[size.id]}
                                        onFocus={(e) => e.target.select()}
                                        onChange={(e) => updateStock(size.id, e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        aria-label={`Sumar una pieza a talla ${size.name}`}
                                        onClick={() => updateStock(size.id, String(stock[size.id] + 1))}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {error && <p className="admin-error">{error}</p>}

            <div className="admin-form__actions">
                <button type="button" className="admin-btn admin-btn--ghost" onClick={onCancel} disabled={saving}>Cancelar</button>
                <button className="admin-btn admin-btn--primary" disabled={saving}>
                    {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear modelo'}
                </button>
            </div>
        </form>
    )
}
