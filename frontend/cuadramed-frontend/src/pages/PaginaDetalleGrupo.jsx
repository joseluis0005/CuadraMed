import { useParams, Link } from 'react-router-dom'
import {useEffect, useState} from "react";
import cliente from "../api/cliente.js";

export default function PaginaDetalleGrupo({ enlazarPerfil = false }) {
    const { id } = useParams()

    const [miembros, setMiembros] = useState([])
    const [error, setError] = useState('')


    useEffect(() =>{
        async function cargar(){
            try{
                const respuesta = await cliente.get(`/grupo/${id}/miembros`)
                setMiembros(respuesta.data)
            } catch (err) {
            setError(err.response?.data?.error ?? 'No se pudieron cargar los datos')
        }
        }
        cargar()
        },[id]
    )

    return (
        <div>
            {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}
            <h3>Detalle del grupo {id}</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                <tr>
                    <th style={{ textAlign: 'left' }}>Id</th>
                    <th style={{ textAlign: 'left' }}>Nombre</th>
                    <th style={{ textAlign: 'left' }}>Email</th>
                    <th style={{ textAlign: 'left' }}>Telefono</th>

                </tr>
                </thead>
                <tbody>
                {miembros.map(u => (
                    <tr key={u.id}>
                        <td>{u.id}</td>
                        <td>{enlazarPerfil ? <Link to={`/planificacion/medicos/${u.id}`}>{u.nombre}</Link> : u.nombre}</td>
                        <td>{u.email}</td>
                        <td>{u.telefono}</td>
                    </tr>
                ))}
                </tbody>
            </table>
            <Link to=".." relative="path">Volver</Link>
        </div>
    )
}