export const ROLES = { ADMIN: 'ADMINISTRADOR', PLANIFICADOR: 'PLANIFICADOR', MEDICO: 'MEDICO' }

export function tieneAlgunRol(usuario, roles) {
    return roles.some(r => usuario?.rol?.includes(r))
}

export function rutaInicio(usuario) {
    if (tieneAlgunRol(usuario, [ROLES.ADMIN])) return '/admin/grupos'
    if (tieneAlgunRol(usuario, [ROLES.PLANIFICADOR])) return '/planificacion/grupos'
    if (tieneAlgunRol(usuario, [ROLES.MEDICO])) return '/medico'
    return '/login'
}

export const MENU = [
    { rol: ROLES.ADMIN, titulo: 'Administración', enlaces: [
            { to: '/admin/grupos', texto: 'Grupos' },{to: '/admin/asignacion', texto: 'Asignar planificadores'},
            { to: '/admin/medicos', texto: 'Médicos' },
        ]},
    { rol: ROLES.PLANIFICADOR, titulo: 'Planificación', enlaces: [
            { to: '/planificacion/grupos', texto: 'Grupos' },
            { to: '/planificacion/medicos', texto: 'Médicos' },
        ]},
    { rol: ROLES.MEDICO, titulo: 'Mi espacio', enlaces: [
            { to: '/medico', texto: 'Inicio' },
        ]},
]