import { BrowserRouter, Route, Routes } from 'react-router'
import { AuthProvider } from './components/AuthProvider'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { AuthPage } from './pages/AuthPage'
import { HomePage } from './pages/HomePage'
import { ImportPage } from './pages/ImportPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { RoomPage } from './pages/RoomPage'
import { RoomsPage } from './pages/RoomsPage'
import { TastesPage } from './pages/TastesPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<AuthPage mode="login" />} />
            <Route path="registro" element={<AuthPage mode="register" />} />
            <Route path="gustos" element={<RequireAuth><TastesPage /></RequireAuth>} />
            <Route path="gustos/importar" element={<RequireAuth><ImportPage /></RequireAuth>} />
            <Route path="salas" element={<RequireAuth><RoomsPage /></RequireAuth>} />
            <Route path="salas/:id" element={<RequireAuth><RoomPage /></RequireAuth>} />
            <Route path="perfil" element={<RequireAuth><ProfilePage /></RequireAuth>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
