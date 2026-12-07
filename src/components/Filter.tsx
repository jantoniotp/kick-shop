import { heelSizes } from "../data/sizes"
import { useCatalogStore } from "../store"

type FilterProps = {
    total: number
}

export const Filter = ({ total } : FilterProps) => {

    const { sizeCurrent, setSize } = useCatalogStore();
    const options = [{ id: '', name: 'Todas' }, ...heelSizes];

    return (
        <div className="filter-bar">
            <div className="filter-bar__header">
                <span className="filter-bar__label">Filtrar por talla</span>
                <span className="filter-bar__count">
                    {total} {total === 1 ? 'modelo' : 'modelos'}
                </span>
            </div>
            <div className="filter-bar__chips" role="group" aria-label="Filtrar por talla">
                {options.map((size) => (
                    <button
                        key={size.id || 'all'}
                        type="button"
                        className={`chip ${sizeCurrent === size.id ? 'chip--active' : ''}`}
                        aria-pressed={sizeCurrent === size.id}
                        onClick={() => setSize(size.id)}
                    >
                        {size.name}
                    </button>
                ))}
            </div>
        </div>
    )
}
