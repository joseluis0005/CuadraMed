import {useEffect, useState} from "react";
import cliente from "../api/cliente.js";

export default function PaginaAsignarPlanificadores() {

    const [medicos, setMedicos] = useState([])
    const [idsPlanificadores, setIdsPlanificadores] = useState(new Set())
    const [error, setError] = useState('')
    const [mensaje, setMensaje] = useState('')


    useEffect(() =>{
            async function cargar(){
                try{
                    const respuesta = await cliente.get('/medico/activo')
                    setMedicos(respuesta.data)

                    const respuestaPlanificadores = await cliente.get('/medico/planificadores')
                    setIdsPlanificadores(new Set(respuestaPlanificadores.data.map(m => m.id)))
                } catch (err) {
                    setError(err.response?.data?.error ?? 'No se pudieron cargar los datos')
                }
            }
            cargar()
        },[]
    )

    async function gestionarPlanificador(medico,activar) {
        setError('')
        setMensaje('')

        try {
            await cliente.put(`/medico/gestionarPlanificador/${medico.id}/${activar}`)
            setIdsPlanificadores(previos => {
                const nuevos = new Set(previos)
                activar ? nuevos.add(medico.id) : nuevos.delete(medico.id)
                return nuevos
            })
            setMensaje(activar
                ? `${medico.nombre} ahora es planificador`
                : `${medico.nombre} ya no es planificador`)
        } catch (err) {
            setError(err.response?.data?.error ?? 'No se pudo cambiar el rol de planificador')
        }
    }

    return (
        <div>
            <h3>Asignar planificadores</h3>

            {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}
            {mensaje && <p style={{ color: 'green', fontSize: '14px' }}>{mensaje}</p>}

            {medicos.length === 0 && !error && <p>No hay médicos activos.</p>}

            {medicos.length > 0 && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                    <tr>
                        <th style={{ textAlign: 'left' }}>Id</th>
                        <th style={{ textAlign: 'left' }}>Nombre</th>
                        <th style={{ textAlign: 'left' }}>Email</th>
                        <th style={{ textAlign: 'left' }}>Teléfono</th>
                        <th style={{ textAlign: 'left' }}>Planificador</th>
                    </tr>
                    </thead>
                    <tbody>
                    {medicos.map(m => (
                        <tr key={m.id}>
                            <td>{m.id}</td>
                            <td>{m.nombre}</td>
                            <td>{m.email}</td>
                            <td>{m.telefono}</td>
                            <td>
                                {idsPlanificadores.has(m.id)
                                    ? <button onClick={() => gestionarPlanificador(m,false)}>Quitar rol planificador</button>
                                    : <button onClick={() => gestionarPlanificador(m,true)}>Asignar planificador</button>}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    )
}
