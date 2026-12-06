package com.ujaen.cuadramed.controladores;

import com.ujaen.cuadramed.dto.EdicionMedicoDTO;
import com.ujaen.cuadramed.dto.LoginDTO;
import com.ujaen.cuadramed.dto.RegistroDTO;
import com.ujaen.cuadramed.dto.RespuestaAutenticacionDTO;
import com.ujaen.cuadramed.dto.UsuarioDTO;
import com.ujaen.cuadramed.model.Usuario;
import com.ujaen.cuadramed.service.ServicioAutenticacion;
import com.ujaen.cuadramed.service.ServicioMedico;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/medico")
public class ControladorMedico {
    @Autowired
    ServicioAutenticacion servicioAutenticacion;

    @Autowired
    ServicioMedico servicioMedico;

    @PreAuthorize("hasAnyRole('PLANIFICADOR','ADMINISTRADOR')")
    @PostMapping("/alta")
    public ResponseEntity<UsuarioDTO> altaMedico(@Valid @RequestBody RegistroDTO peticion){
        Usuario usuarioARegistrar = servicioAutenticacion.registro(peticion);
        UsuarioDTO usuarioDTO = UsuarioDTO.desde(usuarioARegistrar);
        return ResponseEntity.ok(usuarioDTO);
    }

    @PreAuthorize("hasAnyRole('PLANIFICADOR','ADMINISTRADOR')")
    @PutMapping("/{id}")
    public ResponseEntity<UsuarioDTO> editaMedico(@PathVariable Long id, @Valid @RequestBody EdicionMedicoDTO peticion){
        Usuario datos = new Usuario(id, peticion.nombre(), peticion.telefono(), peticion.email());
        Usuario medicoEditado = servicioMedico.editarMedico(datos);
        return ResponseEntity.ok(UsuarioDTO.desde(medicoEditado));
    }

    @PreAuthorize("hasAnyRole('PLANIFICADOR','ADMINISTRADOR')")
    @GetMapping
    public List<UsuarioDTO> listarMedicos() {
        return servicioMedico.listarMedicos().stream()
                .map(UsuarioDTO::desde)
                .toList();
    }

    @PreAuthorize("hasAnyRole('PLANIFICADOR','ADMINISTRADOR')")
    @GetMapping("/planificadores")
    public List<UsuarioDTO> listarMedicosPlanificadores() {
        return servicioMedico.listarMedicosPlanificadores().stream()
                .map(UsuarioDTO::desde)
                .toList();
    }

    @PreAuthorize("hasAnyRole('PLANIFICADOR','ADMINISTRADOR')")
    @GetMapping("/activo")
    public List<UsuarioDTO> listarMedicosActivos() {
        return servicioMedico.listarMedicosActivos().stream()
                .map(UsuarioDTO::desde)
                .toList();
    }

    @PreAuthorize("hasAnyRole('PLANIFICADOR','ADMINISTRADOR')")
    @PutMapping("/{id}/baja")
    public ResponseEntity<Void> bajaMedico(@PathVariable Long id){
        servicioMedico.darDeBaja(id);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasAnyRole('PLANIFICADOR','ADMINISTRADOR')")
    @GetMapping("/{id}")
    public ResponseEntity<UsuarioDTO> consultaMedico(@PathVariable Long id){
        Usuario user = servicioMedico.buscarMedico(id);
        UsuarioDTO dto = UsuarioDTO.desde(user);
        return ResponseEntity.ok(dto);
    }

    @PreAuthorize("hasRole('ADMINISTRADOR')")
    @PutMapping("/gestionarPlanificador/{id}/{activar}")
    public ResponseEntity<Void> asignarResponsable(@PathVariable Long id,@PathVariable boolean activar){
        if(activar){
            servicioMedico.asignarRolPlanificador(id);
        }else{
            servicioMedico.quitarRolPlanificador(id);
        }

        return ResponseEntity.noContent().build();
    }
}