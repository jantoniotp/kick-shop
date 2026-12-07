import { FormEvent, useState } from 'react'
import { supabase } from '../api/supabaseClient'

export function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) setError('Correo o contraseña incorrectos')
        setLoading(false)
    }

    return (
        <div className="admin-center">
            <form className="admin-card admin-card--narrow" onSubmit={handleSubmit}>
                <img className="admin-login__logo" src="/img/logo.png" alt="KickShop" />
                <h1 className="admin-title">Backoffice</h1>

                <label className="admin-field">
                    <span>Correo</span>
                    <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>

                <label className="admin-field">
                    <span>Contraseña</span>
                    <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>

                {error && <p className="admin-error">{error}</p>}

                <button className="admin-btn admin-btn--primary admin-btn--block" disabled={loading}>
                    {loading ? 'Entrando…' : 'Entrar'}
                </button>
            </form>
        </div>
    )
}
