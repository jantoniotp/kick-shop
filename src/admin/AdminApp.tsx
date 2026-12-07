import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../api/supabaseClient'
import { isCurrentUserAdmin } from './api'
import { Login } from './Login'
import { ProductList } from './ProductList'
import { ProductForm } from './ProductForm'
import type { AdminProduct } from './types'
import './admin.css'

type View = { name: 'list' } | { name: 'form'; product?: AdminProduct }

export default function AdminApp() {
    const [session, setSession] = useState<Session | null>(null)
    const [checking, setChecking] = useState(true)
    const [isAdmin, setIsAdmin] = useState(false)
    const [view, setView] = useState<View>({ name: 'list' })
    const [notice, setNotice] = useState('')

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => setSession(data.session))
        const { data } = supabase.auth.onAuthStateChange((_event, newSession) => setSession(newSession))
        return () => data.subscription.unsubscribe()
    }, [])

    const userId = session?.user.id

    useEffect(() => {
        if (!userId) {
            setIsAdmin(false)
            setChecking(false)
            return
        }
        setChecking(true)
        isCurrentUserAdmin()
            .then(setIsAdmin)
            .catch(() => setIsAdmin(false))
            .finally(() => setChecking(false))
    }, [userId])

    useEffect(() => {
        if (!notice) return
        const timer = setTimeout(() => setNotice(''), 3500)
        return () => clearTimeout(timer)
    }, [notice])

    const logout = () => supabase.auth.signOut()

    if (checking) return <div className="admin-center"><p>Cargando…</p></div>

    if (!session) return <Login />

    if (!isAdmin) {
        return (
            <div className="admin-center">
                <div className="admin-card admin-card--narrow">
                    <h1 className="admin-title">Sin acceso</h1>
                    <p>La cuenta <strong>{session.user.email}</strong> no tiene permisos de administración.</p>
                    <button className="admin-btn admin-btn--dark" onClick={logout}>Cerrar sesión</button>
                </div>
            </div>
        )
    }

    return (
        <div className="admin">
            <header className="admin-topbar">
                <div className="admin-topbar__brand">
                    <img src="/img/logo.png" alt="KickShop" />
                    <span>Backoffice</span>
                </div>
                <div className="admin-topbar__actions">
                    <a href="#/" className="admin-link">Ver tienda</a>
                    <span className="admin-topbar__user">{session.user.email}</span>
                    <button className="admin-btn admin-btn--ghost" onClick={logout}>Salir</button>
                </div>
            </header>

            <main className="admin-main">
                {view.name === 'list' ? (
                    <ProductList
                        onCreate={() => setView({ name: 'form' })}
                        onEdit={(product) => setView({ name: 'form', product })}
                        onNotice={setNotice}
                    />
                ) : (
                    <ProductForm
                        product={view.product}
                        onCancel={() => setView({ name: 'list' })}
                        onSaved={(message) => {
                            setNotice(message)
                            setView({ name: 'list' })
                        }}
                    />
                )}
            </main>

            {notice && <div className="admin-toast" role="status">{notice}</div>}
        </div>
    )
}
