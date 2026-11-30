import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../hooks/auth-context'
import { OfflineBanner } from './OfflineBanner'

export function Layout() {
  const { user } = useAuth()
  return (
    <>
      <OfflineBanner />
      <header className="topbar">
        <NavLink to="/" className="brand">
          MusicMatch
        </NavLink>
        <nav aria-label="Principal">
          {user ? (
            <>
              <NavLink to="/salas">Salas</NavLink>
              <NavLink to="/gustos">Mis gustos</NavLink>
              <NavLink to="/perfil">{user.username}</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login">Entrar</NavLink>
              <NavLink to="/registro">Crear cuenta</NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  )
}
