package com.ujaen.cuadramed.controladores;

import com.ujaen.cuadramed.dto.AltaGrupoDTO;
import com.ujaen.cuadramed.dto.GrupoDTO;
import com.ujaen.cuadramed.dto.UsuarioDTO;
import com.ujaen.cuadramed.model.Grupo;
import com.ujaen.cuadramed.model.Usuario;
import com.ujaen.cuadramed.service.ServicioGrupo;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/grupo")
public class ControladorGrupo {
    @Autowired
    ServicioGrupo servicioGrupo;

    @PreAuthorize("hasRole('ADMINISTRADOR')")
    @PostMapping("/alta")
    public ResponseEntity<GrupoDTO> altaGrupo(@Valid @RequestBody AltaGrupoDTO peticion){
        Grupo grupo = servicioGrupo.crearGrupo(peticion.nombre(), peticion.especialidad(), peticion.idResponsable());
        return ResponseEntity.ok(GrupoDTO.desde(grupo));
    }

    @PreAuthorize("hasRole('ADMINISTRADOR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> bajaGrupo(@PathVariable Long id){
        servicioGrupo.eliminarGrupo(id);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasRole('ADMINISTRADOR')")
    @PutMapping("/{idGrupo}/responsable/{idUsuario}")
    public ResponseEntity<GrupoDTO> cambiarResponsable(@PathVariable Long idGrupo,@PathVariable Long idUsuario){
        Grupo grupo = servicioGrupo.cambiarPlanificador(idGrupo,idUsuario);
        return ResponseEntity.ok(GrupoDTO.desde(grupo));
    }

    @PreAuthorize("hasAnyRole('ADMINISTRADOR','PLANIFICADOR')")
    @GetMapping
    public ResponseEntity<List<GrupoDTO>> listarGrupos() {
        List<GrupoDTO> grupos = servicioGrupo.getGrupos().stream()
                .map(GrupoDTO::desde)
                .toList();
        return ResponseEntity.ok(grupos);
    }

    @PreAuthorize("hasAnyRole('ADMINISTRADOR','PLANIFICADOR')")
    @GetMapping("/{id}/consulta")
    public ResponseEntity<GrupoDTO> consultaGrupo(@PathVariable Long id){
        return ResponseEntity.ok(GrupoDTO.desde(servicioGrupo.buscarGrupo(id)));
    }

    @PreAuthorize("hasAnyRole('ADMINISTRADOR','PLANIFICADOR')")
    @PostMapping("/{id}/miembros/{idMedico}")
    public ResponseEntity<GrupoDTO> anadirMiembro(@PathVariable Long id, @PathVariable Long idMedico,
                                                  @AuthenticationPrincipal String email){
        return ResponseEntity.ok(GrupoDTO.desde(servicioGrupo.anadirMiembro(id, idMedico, email)));
    }

    @PreAuthorize("hasRole('PLANIFICADOR')")
    @DeleteMapping("/{id}/miembros/{idMedico}")
    public ResponseEntity<GrupoDTO> quitarMiembro(@PathVariable Long id, @PathVariable Long idMedico,
                                                  @AuthenticationPrincipal String email){
        return ResponseEntity.ok(GrupoDTO.desde(servicioGrupo.quitarMiembro(id, idMedico, email)));
    }

    @PreAuthorize("hasAnyRole('ADMINISTRADOR','PLANIFICADOR')")
    @GetMapping("/{idGrupo}/miembros")
    public ResponseEntity<List<UsuarioDTO>> listarUsuariosDeGrupo(@PathVariable Long idGrupo){
        List<UsuarioDTO> lista = new ArrayList<>();
        for (Usuario user : servicioGrupo.obtenerUsuariosGrupo(idGrupo)){
            lista.add(UsuarioDTO.desde(user));
        }
        return ResponseEntity.ok(lista);
    }

}
