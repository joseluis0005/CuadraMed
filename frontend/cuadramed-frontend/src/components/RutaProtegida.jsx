import {Navigate, Outlet} from 'react-router-dom'
import {rutaInicio, tieneAlgunRol} from "../auth/roles.js";

export default function RutaProtegida({ usuario, roles }) {

    if (!usuario) return <Navigate to="/login" replace />

    if (roles && !tieneAlgunRol(usuario, roles)) return <Navigate to={rutaInicio(usuario)} replace />

    return <Outlet />
}