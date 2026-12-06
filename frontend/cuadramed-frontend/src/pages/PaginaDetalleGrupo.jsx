import { useParams, Link } from 'react-router-dom'
import {useEffect, useState} from "react";
import cliente from "../api/cliente.js";

export default function PaginaDetalleGrupo({ enlazarPerfil = false, usuario }) {
    const { id } = useParams()

    const [grupo, setGrupo] = useState(null)
    const [miembros, setMiembros] = useState([])
    const [medicosActivos, setMedicosActivos] = useState([])
    const [idMedicoNuevo, setIdMedicoNuevo] = useState('')
    const [error, setError] = useState('')
    const [mensaje, setMensaje] = useState('')

    // Solo el responsable del grupo puede añadir y quitar miembros (el backend también lo comprueba)
    const esResponsable = grupo !== null && grupo.responsable?.id === usuario?.id

    useEffect(() =>{
        async function cargar(){
            try{
                const respuestaGrupo = await cliente.get(`/grupo/${id}`)
                setGrupo(respuestaGrupo.data)

                const respuesta = await cliente.get(`/grupo/${id}/miembros`)
                setMiembros(respuesta.data)
            } catch (err) {
            setError(err.response?.data?.error ?? 'No se pudieron cargar los datos')
        }
        }
        cargar()
        },[id]
    )

    useEffect(() => {
        if (!esResponsable) return

        async function cargarMedicos() {
            try {
                const respuesta = await cliente.get('/medico/activo')
                setMedicosActivos(respuesta.data)
            } catch (err) {
                setError(err.response?.data?.error ?? 'No se pudieron cargar los médicos')
            }
        }
        cargarMedicos()
    }, [esResponsable])

    const candidatos = medicosActivos.filter(m => !miembros.some(miembro => miembro.id === m.id))

    async function anadirMiembro(e) {
        e.preventDefault()
        setError('')
        setMensaje('')

        try {
            await cliente.post(`/grupo/${id}/miembros/${idMedicoNuevo}`)
            const respuesta = await cliente.get(`/grupo/${id}/miembros`)
            setMiembros(respuesta.data)

            const anadido = candidatos.find(m => m.id === Number(idMedicoNuevo))
            setMensaje(`${anadido?.nombre ?? 'El médico'} se ha añadido al grupo`)
            setIdMedicoNuevo('')
        } catch (err) {
            setError(err.response?.data?.error ?? 'No se pudo añadir el médico al grupo')
        }
    }

    async function quitarMiembro(medico) {
        setError('')
        setMensaje('')

        try {
            await cliente.delete(`/grupo/${id}/miembros/${medico.id}`)
            setMiembros(miembros.filter(m => m.id !== medico.id))
            setMensaje(`${medico.nombre} ya no está en el grupo`)
        } catch (err) {
            setError(err.response?.data?.error ?? 'No se pudo quitar el médico del grupo')
        }
    }

    return (
        <div>
            {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}
            {mensaje && <p style={{ color: 'green', fontSize: '14px' }}>{mensaje}</p>}

            <h3>{grupo ? `${grupo.nombre} (${grupo.especialidad})` : `Detalle del grupo ${id}`}</h3>
            {grupo && <p>Responsable: {grupo.responsable?.nombre}</p>}

            {esResponsable && (
                <form onSubmit={anadirMiembro} style={{ margin: '20px 0' }}>
                    <select value={idMedicoNuevo} onChange={e => setIdMedicoNuevo(e.target.value)} required>
                        <option value="">Elige un médico</option>
                        {candidatos.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                    </select>
                    <button type="submit">Añadir al grupo</button>
                </form>
            )}

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                <tr>
                    <th style={{ textAlign: 'left' }}>Id</th>
                    <th style={{ textAlign: 'left' }}>Nombre</th>
                    <th style={{ textAlign: 'left' }}>Email</th>
                    <th style={{ textAlign: 'left' }}>Telefono</th>
                    {esResponsable && <th></th>}
                </tr>
                </thead>
                <tbody>
                {miembros.map(u => (
                    <tr key={u.id}>
                        <td>{u.id}</td>
                        <td>{enlazarPerfil ? <Link to={`/planificacion/medicos/${u.id}`}>{u.nombre}</Link> : u.nombre}</td>
                        <td>{u.email}</td>
                        <td>{u.telefono}</td>
                        {esResponsable && (
                            <td>
                                {u.id !== grupo.responsable?.id && (
                                    <button onClick={() => quitarMiembro(u)}>Quitar</button>
                                )}
                            </td>
                        )}
                    </tr>
                ))}
                </tbody>
            </table>
            <Link to=".." relative="path">Volver</Link>
        </div>
    )
}
