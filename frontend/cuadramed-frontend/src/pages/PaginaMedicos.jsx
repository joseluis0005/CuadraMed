import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import cliente from '../api/cliente'

export default function PaginaMedicos() {
    const [medicos, setMedicos] = useState([])
    const [error, setError] = useState('')

    // Empieza con el mensaje que deja PaginaEditarMedico al volver aquí
    const location = useLocation()
    const [mensaje, setMensaje] = useState(location.state?.mensaje ?? '')

    // Formulario de alta
    const [nombre, setNombre] = useState('')
    const [email, setEmail] = useState('')
    const [contrasena, setContrasena] = useState('')
    const [telefono, setTelefono] = useState('')

    // Médico cuya baja se está confirmando (null si ninguno)
    const [idBaja, setIdBaja] = useState(null)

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

    async function darDeAlta(e) {
        e.preventDefault()
        setError('')
        setMensaje('')

        try {
            const respuesta = await cliente.post('/medico/alta', { nombre, email, contrasena, telefono })
            setMedicos([...medicos, respuesta.data])
            setMensaje(`Se ha dado de alta a ${respuesta.data.nombre}`)
            setNombre('')
            setEmail('')
            setContrasena('')
            setTelefono('')
        } catch (err) {
            setError(err.response?.data?.error ?? 'No se pudo dar de alta al médico')
        }
    }

    async function darDeBaja(medico) {
        setError('')
        setMensaje('')

        try {
            await cliente.put(`/medico/${medico.id}/baja`)
            setMedicos(medicos.filter(m => m.id !== medico.id))
            setMensaje(`Se ha dado de baja a ${medico.nombre}`)
        } catch (err) {
            setError(err.response?.data?.error ?? 'No se pudo dar de baja al médico')
        } finally {
            setIdBaja(null)
        }
    }

    return (
        <div>
            <h3>Médicos</h3>

            <form onSubmit={darDeAlta} style={{ marginBottom: '20px' }}>
                <input
                    value={nombre}
                    onChange={e => setNombre(e.target.value)}
                    placeholder="Nombre"
                    required
                />
                <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Email"
                    autoComplete="off"
                    required
                />
                <input
                    type="password"
                    value={contrasena}
                    onChange={e => setContrasena(e.target.value)}
                    placeholder="Contraseña"
                    autoComplete="new-password"
                    required
                />
                <input
                    value={telefono}
                    onChange={e => setTelefono(e.target.value)}
                    placeholder="Teléfono"
                    required
                />
                <button type="submit">Dar de alta</button>
            </form>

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
                            <td><Link to={`${u.id}`}>{u.nombre}</Link></td>
                            <td>{u.email}</td>
                            <td>{u.telefono}</td>
                            <td>
                                <Link to={`${u.id}/editar`}>Editar</Link>{' '}
                                {idBaja === u.id ? (
                                    <>
                                        ¿Dar de baja?{' '}
                                        <button onClick={() => darDeBaja(u)}>Sí</button>{' '}
                                        <button onClick={() => setIdBaja(null)}>No</button>
                                    </>
                                ) : (
                                    <button onClick={() => setIdBaja(u.id)}>Dar de baja</button>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    )
}
