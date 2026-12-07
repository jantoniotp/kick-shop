import { useEffect, useMemo, useState } from 'react'
import { heelSizes } from '../data/sizes'
import { productImageUrl } from '../utils/image'
import { activeStock, deleteProduct, fetchAdminProducts } from './api'
import type { AdminProduct } from './types'

type ProductListProps = {
    onCreate: () => void
    onEdit: (product: AdminProduct) => void
    onNotice: (message: string) => void
}

export function ProductList({ onCreate, onEdit, onNotice }: ProductListProps) {
    const [products, setProducts] = useState<AdminProduct[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')

    const load = () => {
        setLoading(true)
        fetchAdminProducts()
            .then((data) => {
                setProducts(data)
                setError('')
            })
            .catch(() => setError('No se pudieron cargar los modelos'))
            .finally(() => setLoading(false))
    }

    useEffect(load, [])

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase()
        return term ? products.filter((p) => p.name.toLowerCase().includes(term)) : products
    }, [products, search])

    const handleDelete = async (product: AdminProduct) => {
        if (!window.confirm(`¿Eliminar "${product.name}"? Dejará de mostrarse en la tienda.`)) return
        try {
            await deleteProduct(product.id)
            setProducts((list) => list.filter((p) => p.id !== product.id))
            onNotice(`"${product.name}" eliminado`)
        } catch {
            onNotice('No se pudo eliminar el modelo')
        }
    }

    return (
        <section>
            <div className="admin-pagehead">
                <div>
                    <h1 className="admin-title">Modelos</h1>
                    <p className="admin-muted">{products.length} modelos en el catálogo</p>
                </div>
                <button className="admin-btn admin-btn--primary" onClick={onCreate}>+ Nuevo modelo</button>
            </div>

            <input
                className="admin-search"
                type="search"
                placeholder="Buscar por nombre…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {error && <p className="admin-error">{error}</p>}

            {loading ? (
                <p className="admin-muted">Cargando…</p>
            ) : filtered.length === 0 ? (
                <p className="admin-empty">{search ? 'Ningún modelo coincide con la búsqueda.' : 'Aún no hay modelos.'}</p>
            ) : (
                <div className="admin-table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Modelo</th>
                                <th>Precio</th>
                                <th>Stock por talla</th>
                                <th>Total</th>
                                <th aria-label="Acciones"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((product) => {
                                const stock = activeStock(product)
                                const total = Object.values(stock).reduce((sum, qty) => sum + qty, 0)
                                return (
                                    <tr key={product.id}>
                                        <td>
                                            <div className="admin-product">
                                                <img src={productImageUrl(product.image)} alt="" loading="lazy" />
                                                <span>{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="admin-nowrap admin-cell-price">${product.price}</td>
                                        <td className="admin-cell-stock">
                                            <div className="admin-stock">
                                                {heelSizes.filter((s) => stock[s.id] !== undefined).map((s) => (
                                                    <span key={s.id} className={`admin-stock__tag ${stock[s.id] === 0 ? 'is-out' : ''}`}>
                                                        {s.name} <b>{stock[s.id]}</b>
                                                    </span>
                                                ))}
                                                {Object.keys(stock).length === 0 && <span className="admin-muted">Sin tallas</span>}
                                            </div>
                                        </td>
                                        <td className="admin-cell-total" data-label="Total en stock">
                                            <span className={`admin-badge ${total === 0 ? 'admin-badge--out' : total <= 3 ? 'admin-badge--low' : ''}`}>
                                                {total}
                                            </span>
                                        </td>
                                        <td className="admin-actions">
                                            <button className="admin-btn admin-btn--ghost" onClick={() => onEdit(product)}>Editar</button>
                                            <button className="admin-btn admin-btn--danger" onClick={() => handleDelete(product)}>Eliminar</button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}
