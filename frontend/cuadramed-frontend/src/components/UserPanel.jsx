export default function UserPanel({ usuario }) {
  return (
    <div>
      <h3>Bienvenido a CuadraMed</h3>
      <p><strong>ID:</strong> {usuario.id}</p>
      <p><strong>Roles:</strong> {usuario.rol.join(', ')}</p>
    </div>
  )
}
