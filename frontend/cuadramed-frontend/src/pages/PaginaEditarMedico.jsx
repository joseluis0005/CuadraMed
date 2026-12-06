import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import cliente from '../api/cliente'

export default function PaginaEditarMedico() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [nombre, setNombre] = useState('')
    const [email, setEmail] = useState('')
    const [telefono, setTelefono] = useState('')
    const [cargado, setCargado] = useState(false)
    const [error, setError] = useState('')

    // Rellena el formulario con los datos actuales del médico
    useEffect(() => {
        async function cargar() {
            try {
                const respuesta = await cliente.get(`/medico/${id}`)
                setNombre(respuesta.data.nombre)
                setEmail(respuesta.data.email)
                setTelefono(respuesta.data.telefono)
                setCargado(true)
            } catch (err) {
                setError(err.response?.data?.error ?? 'No se pudieron cargar los datos del médico')
            }
        }
        cargar()
    }, [id])

    async function guardar(e) {
        e.preventDefault()
        setError('')

        try {
            const respuesta = await cliente.put(`/medico/${id}`, { nombre, email, telefono })
            // Vuelve al listado del que se vino (/admin/medicos o /planificacion/medicos)
            navigate('../..', {
                relative: 'path',
                state: { mensaje: `Se han guardado los datos de ${respuesta.data.nombre}` }
            })
        } catch (err) {
            setError(err.response?.data?.error ?? 'No se pudieron guardar los cambios')
        }
    }

    return (
        <div>
            <h3>Editar médico</h3>

            {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}

            {!cargado && !error && <p>Cargando...</p>}

            {cargado && (
                <form onSubmit={guardar}>
                    <div>
                        <label htmlFor="nombre">Nombre</label>
                        <input id="nombre" value={nombre} onChange={e => setNombre(e.target.value)} required />
                    </div>

                    <div>
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>

                    <div>
                        <label htmlFor="telefono">Teléfono</label>
                        <input id="telefono" value={telefono} onChange={e => setTelefono(e.target.value)} required />
                    </div>

                    <button type="submit">Guardar cambios</button>
                </form>
            )}

            <Link to="../.." relative="path">Cancelar</Link>
        </div>
    )
}
