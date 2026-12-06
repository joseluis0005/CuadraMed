import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import cliente from '../api/cliente'

export default function PaginaMedicos() {
    const [medicos, setMedicos] = useState([])
    const [error, setError] = useState('')

    const location = useLocation()
    const mensaje = location.state?.mensaje

    useEffect(() => {
        async function cargar() {
            try {
                const respuesta = await cliente.get('/medico/activo')
                setMedicos(respuesta.data)
            } catch (err) {
                setError(err.response?.data?.error ?? 'No se pudieron cargar los médicos')
            }
        }
        cargar()
    }, [])

    return (
        <div>
            <h3>Médicos</h3>

            {mensaje && <p style={{ color: 'green', fontSize: '14px' }}>{mensaje}</p>}
            {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}

            {medicos.length === 0 && !error && <p>No hay médicos activos.</p>}

            {medicos.length > 0 && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                    <tr>
                        <th style={{ textAlign: 'left' }}>Nombre</th>
                        <th style={{ textAlign: 'left' }}>Email</th>
                        <th style={{ textAlign: 'left' }}>Teléfono</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {medicos.map(u => (
                        <tr key={u.id}>
                            <td>{<Link to={`/planificacion/medicos/${u.id}`}>{u.nombre}</Link>}</td>
                            <td>{u.email}</td>
                            <td>{u.telefono}</td>
                            <td><Link to={`${u.id}/editar`}>Editar</Link></td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    )
}
