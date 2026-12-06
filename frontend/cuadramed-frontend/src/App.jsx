import { useState } from 'react'
import axios from 'axios'
import LoginForm from './components/LoginForm'
import './App.css'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import RutaProtegida from './components/RutaProtegida'
import Layout from './components/Layout'
import PaginaGrupos from './pages/PaginaGrupos.jsx'
import PaginaDetalleGrupo from './pages/PaginaDetalleGrupo.jsx'
import PaginaPerfil from './pages/PaginaPerfil.jsx'
import PaginaAsignarPlanificadores from './pages/PaginaAsignarPlanificadores.jsx'
import PaginaMedicos from './pages/PaginaMedicos.jsx'
import PaginaEditarMedico from './pages/PaginaEditarMedico.jsx'
import UserPanel from './components/UserPanel'
import { ROLES, rutaInicio } from './auth/roles'

function sesionDesdeToken() {
    const token = localStorage.getItem('token')
    if (!token) return null

    const trozoDatos = token.split('.')[1]
    const datos = JSON.parse(atob(trozoDatos.replace(/-/g, '+').replace(/_/g, '/')))

    if (datos.exp * 1000 < Date.now()) {
        localStorage.removeItem('token')
        return null
    }

    return { id: datos.id, rol: datos.roles, token }
}

function App() {
    const [email, setEmail] = useState('admin@cuadramed.es')
    const [password, setPassword] = useState('admin123')
    const [usuario, setUsuario] = useState(sesionDesdeToken)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            const respuesta = await axios.post('http://localhost:8080/api/auth/login', {
                email: email,
                password: password
            })

            setUsuario(respuesta.data)
            localStorage.setItem('token', respuesta.data.token)


            navigate(rutaInicio(respuesta.data))
        } catch (err) {
            if (err.response && err.response.status === 401) {
                setError('El usuario o la contraseña no son válidos')
            } else {
                setError('Error al conectar con el servidor Spring Boot')
            }
        }
    }

    const handleLogout = () => {
        setUsuario(null)
        localStorage.removeItem('token')
        navigate('/login')
    }

    return (
        <Routes>

            <Route path="/login" element={
                usuario
                    ? <Navigate to={rutaInicio(usuario)} replace />
                    : <LoginForm
                        email={email}
                        setEmail={setEmail}
                        password={password}
                        setPassword={setPassword}
                        handleSubmit={handleSubmit}
                        error={error}
                    />
            } />


            <Route element={<RutaProtegida usuario={usuario} />}>
                <Route element={<Layout usuario={usuario} handleLogout={handleLogout} />}>

                    <Route index element={<Navigate to={rutaInicio(usuario)} replace />} />


                    <Route path="admin" element={<RutaProtegida usuario={usuario} roles={[ROLES.ADMIN]} />}>
                        <Route path="grupos" element={<PaginaGrupos puedeCrear />} />
                        <Route path="grupos/:id" element={<PaginaDetalleGrupo />} />
                        <Route path="asignacion" element={<PaginaAsignarPlanificadores />} />
                        <Route path="medicos" element={<PaginaMedicos />} />
                        <Route path="medicos/:id" element={<PaginaPerfil />} />
                        <Route path="medicos/:id/editar" element={<PaginaEditarMedico />} />
                    </Route>


                    <Route path="planificacion" element={<RutaProtegida usuario={usuario} roles={[ROLES.PLANIFICADOR]} />}>
                        <Route path="grupos" element={<PaginaGrupos />} />
                        <Route path="grupos/:id" element={<PaginaDetalleGrupo enlazarPerfil usuario={usuario} />} />
                        <Route path="medicos" element={<PaginaMedicos />} />
                        <Route path="medicos/:id" element={<PaginaPerfil />} />
                        <Route path="medicos/:id/editar" element={<PaginaEditarMedico />} />
                    </Route>


                    <Route path="medico" element={<RutaProtegida usuario={usuario} roles={[ROLES.MEDICO]} />}>
                        <Route index element={<UserPanel usuario={usuario} />} />
                    </Route>
                </Route>
            </Route>


            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App
