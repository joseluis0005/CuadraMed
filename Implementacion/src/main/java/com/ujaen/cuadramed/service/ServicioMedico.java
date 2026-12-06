package com.ujaen.cuadramed.service;

import com.ujaen.cuadramed.excepciones.EmailYaRegistradoExcep;
import com.ujaen.cuadramed.excepciones.MedicoNoActivoExcep;
import com.ujaen.cuadramed.excepciones.MedicoNoEncontradoExcep;
import com.ujaen.cuadramed.model.Rol;
import com.ujaen.cuadramed.model.Usuario;
import com.ujaen.cuadramed.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional
public class ServicioMedico {
    @Autowired
    private UsuarioRepository repositorioUsuario;

    public Usuario buscarMedico(Long id) {
        Usuario u = repositorioUsuario.findById(id)
                .orElseThrow(() -> new MedicoNoEncontradoExcep("No se encontro el medico con id " + id));
        if (!u.tieneRol(Rol.MEDICO)) {
            throw new MedicoNoEncontradoExcep("No se encontro el medico con id " + id);
        }
        return u;
    }
    public void anadirMedico(@Valid Usuario medico){
        if(repositorioUsuario.existsByEmail(medico.getEmail())){
            throw new EmailYaRegistradoExcep("Ya existe un usuario con el email " + medico.getEmail());
        }
        repositorioUsuario.save(medico);
    }

    public List<Usuario> listarMedicos(){
        return repositorioUsuario.findByRolesContaining((Rol.MEDICO));
    }

    public List<Usuario> listarMedicosPlanificadores(){
        return repositorioUsuario.findByRolesContaining(Rol.PLANIFICADOR).stream()
                .filter(u -> u.tieneRol(Rol.MEDICO) && u.isActivo())
                .toList();
    }

    public List<Usuario> listarMedicosActivos(){
        return repositorioUsuario.findByActivoTrue().stream()
                .filter(u -> u.tieneRol(Rol.MEDICO))
                .toList();
    }

    public Usuario asignarRolPlanificador(Long id) {
        Usuario medico = buscarMedico(id);
        if (!medico.isActivo()) {
            throw new MedicoNoActivoExcep("El medico con id " + id + " no esta activo");
        }
        medico.getRoles().add(Rol.PLANIFICADOR);
        return medico;
    }

    public Usuario quitarRolPlanificador(Long id) {
        Usuario medico = buscarMedico(id);
        if (!medico.isActivo()) {
            throw new MedicoNoActivoExcep("El medico con id " + id + " no esta activo");
        }
        medico.getRoles().remove(Rol.PLANIFICADOR);
        return medico;
    }

    public void darDeBaja(Long id) {
        buscarMedico(id).setActivo(false);
    }

    public Usuario editarMedico(Usuario datos) {
        Usuario medico = buscarMedico(datos.getId());

        if (repositorioUsuario.existsByEmailAndIdNot(datos.getEmail(), datos.getId())) {
            throw new EmailYaRegistradoExcep("Ya existe otro usuario con el email " + datos.getEmail());
        }

        medico.setNombre(datos.getNombre());
        medico.setEmail(datos.getEmail());
        medico.setTelefono(datos.getTelefono());

        return medico;
    }
}
