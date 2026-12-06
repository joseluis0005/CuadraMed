import cliente from '../api/cliente'
import {useEffect, useState} from "react";
import {useParams, useNavigate} from "react-router-dom";

export default function PaginaPerfil() {
    const [medico, setMedico] = useState(null)
    const [error, setError] = useState('')
    const { id } = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        async function cargar() {
            try{
                const respuesta = await cliente.get(`/medico/${id}`)
                setMedico(respuesta.data)
            } catch (err) {
                setError(err.response?.data?.error ?? 'No se pudieron cargar los datos')
            }
        }
        cargar()
    },[id])

    return (
        <div>
            <h3>Perfil del médico</h3>

            {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}

            {!medico && !error && <p>Cargando...</p>}

            {medico && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                    <tr>
                        <th style={{ textAlign: 'left' }}>Id</th>
                        <td>{medico.id}</td>
                    </tr>
                    <tr>
                        <th style={{ textAlign: 'left' }}>Nombre</th>
                        <td>{medico.nombre}</td>
                    </tr>
                    <tr>
                        <th style={{ textAlign: 'left' }}>Email</th>
                        <td>{medico.email}</td>
                    </tr>
                    <tr>
                        <th style={{ textAlign: 'left' }}>Teléfono</th>
                        <td>{medico.telefono}</td>
                    </tr>
                    </tbody>
                </table>
            )}

            {/* Vuelve a la página desde la que se abrió el perfil (un grupo o el listado de médicos) */}
            <button onClick={() => navigate(-1)}>Volver</button>
        </div>
    )
}
