import { Dispatch } from 'react'
import type { ProductCatalog } from '../types'
import type { CartActions } from '../reducers/cart-reducer'
import WhatsAppButton from './WhatsAppButton'
import { productImageUrl } from '../utils/image'

type ProductProps = {
    product : ProductCatalog,
    dispatch: Dispatch<CartActions>
}

export default function Product({product/*, dispatch*/} : ProductProps) {

    const { name, image, description, price, sizes } = product

    return (
        <div className="col-12 col-sm-6 col-lg-4 col-xl-3 d-flex">
            <div className="product-card">
                <div className="product-card__image">
                    <img
                        className="product-image"
                        src={productImageUrl(image)}
                        loading="lazy"
                        alt={name}
                    />
                </div>
                <div className="product-card__body">
                    <h3 className="product-card__title">{name}</h3>
                    <p className="product-card__desc">{description}</p>

                    <div className="product-card__sizes">
                        <span className="product-card__sizes-label">Tallas disponibles</span>
                        <ul className="size-list">
                            {[...sizes]
                                .sort((a, b) => parseFloat(a.name.replace('#', '')) - parseFloat(b.name.replace('#', '')))
                                .map((size) => (
                                    <li
                                        key={size.name}
                                        className={`size-tag ${size.stock > 0 ? '' : 'size-tag--out'}`}
                                        title={size.stock > 0 ? `${size.stock} disponibles` : 'Agotada'}
                                    >
                                        {size.name}
                                        <span className="size-tag__stock">{size.stock > 0 ? size.stock : 'agotada'}</span>
                                    </li>
                                ))}
                        </ul>
                    </div>

                    <div className="product-card__footer">
                        <p className="product-card__price">${price}</p>
                        <WhatsAppButton productName={name} />
                    </div>
                </div>
            </div>
        </div>
    )
}
