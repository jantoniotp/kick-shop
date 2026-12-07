import { useReducer, useEffect } from "react"
import Product from "./components/Product"
import Header from "./components/Header"
import { cartReducer, initialState } from "./reducers/cart-reducer"
import { Filter } from "./components/Filter"
import { useProducts } from "./hooks/useProducts"
import { useCatalogStore } from "./store"
import { Loader } from "./components/Loader/Loader"
import { categories } from "./data/categories"

function App() {

  const [state, dispatch] = useReducer(cartReducer, initialState)

  useEffect(() => {
      localStorage.setItem('cart', JSON.stringify(state.cart))
  }, [state.cart])


  const { sizeCurrent } = useCatalogStore();
  const { products, loading } = useProducts({sizeLabel: sizeCurrent, category: categories[0].id});

  if (loading) return <Loader />;

  return (
    <>
      <Header 
        cart={state.cart}
        dispatch={dispatch}
      />
      
      <main className="container-xl mt-5">
            <section className="section-heading">
                <span className="section-heading__eyebrow">Colección</span>
                <h2 className="section-heading__title">Zapatillas para dama</h2>
                <p className="section-heading__subtitle">
                    Tacones y zapatillas para cada ocasión. Elige tu talla y contáctanos por WhatsApp.
                </p>
            </section>

            <Filter total={products.length} />

            {products.length === 0 ? (
                <div className="empty-state">
                    <p className="fw-bold mb-1">No hay modelos disponibles en esta talla</p>
                    <p className="mb-0">Prueba con otra talla o consulta disponibilidad por WhatsApp.</p>
                </div>
            ) : (
                <div className="row g-4 mt-2">
                    {products.map((product) => (
                        <Product 
                            key={product.id}
                            product={product}
                            dispatch={dispatch}
                        />
                    ))}
                </div>
            )}
      </main>


      <footer className="site-footer mt-5 py-5">
            <div className="container-xl">
                <p className="text-white text-center fs-5 m-0">KickShop &middot; Zapatillas para dama</p>
                <p className="text-center m-0 mt-2 site-footer__legal">Todos los derechos reservados</p>
            </div>
      </footer>
    </>
  )
}

export default App
