import { NavLink, Outlet } from 'react-router-dom'
import { MENU } from '../auth/roles'

export default function Layout({ usuario, handleLogout }) {
    const secciones = MENU.filter(seccion => usuario.rol.includes(seccion.rol))

    return (
        <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
            <nav style={{ width: '220px', padding: '20px', borderRight: '1px solid #ccc' }}>
                <h2>CuadraMed</h2>

                {secciones.map(seccion => (
                    <div key={seccion.rol} style={{ marginBottom: '20px' }}>
                        <strong>{seccion.titulo}</strong>
                        {seccion.enlaces.map(enlace => (
                            <NavLink
                                key={enlace.to}
                                to={enlace.to}
                                style={({ isActive }) => ({
                                    display: 'block',
                                    padding: '4px 0',
                                    fontWeight: isActive ? 'bold' : 'normal',
                                })}
                            >
                                {enlace.texto}
                            </NavLink>
                        ))}
                    </div>
                ))}

                <button onClick={handleLogout}>Cerrar sesión</button>
            </nav>

            <main style={{ flex: 1, padding: '20px' }}>
                <Outlet />
            </main>
        </div>
    )
}
