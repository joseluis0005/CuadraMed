package com.ujaen.cuadramed.controladores;

import com.jayway.jsonpath.JsonPath;
import com.ujaen.cuadramed.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Transactional
public class ControladorMedicoTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UsuarioRepository usuarioRepository;

    private Long idDe(String email) {
        return usuarioRepository.findByEmail(email).orElseThrow().getId();
    }

    private String tokenDe(String email, String password) throws Exception {
        String body = """
            { "email": "%s", "password": "%s" }
            """.formatted(email, password);
        String respuesta = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(respuesta, "$.token");
    }

    private String tokenPlanificador() throws Exception {
        return "Bearer " + tokenDe("responsable@cuadramed.es", "resp123");
    }

    private String tokenMedico() throws Exception {
        return "Bearer " + tokenDe("medico@cuadramed.es", "medico123");
    }

    private String tokenAdmin() throws Exception {
        return "Bearer " + tokenDe("admin@cuadramed.es", "admin123");
    }

    @Test
    void listarMedicosActivosNoIncluyeUsuariosSinRolMedico() throws Exception {
        mockMvc.perform(get("/api/medico/activo")
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].email", hasItem("medico@cuadramed.es")))
                .andExpect(jsonPath("$[*].email", not(hasItem("admin@cuadramed.es"))));
    }

    @Test
    void adminAsignaPlanificadorYElMedicoRecibeElRolAlIniciarSesion() throws Exception {
        mockMvc.perform(put("/api/medico/gestionarPlanificador/{id}/true", idDe("medico2@cuadramed.es"))
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "email": "medico2@cuadramed.es", "password": "medico123" }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol", hasItem("PLANIFICADOR")))
                .andExpect(jsonPath("$.rol", hasItem("MEDICO")));
    }

    @Test
    void asignarPlanificadorAUsuarioQueNoEsMedicoDebeDevolver404() throws Exception {
        mockMvc.perform(put("/api/medico/gestionarPlanificador/{id}/true", idDe("admin@cuadramed.es"))
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isNotFound());
    }

    @Test
    void asignarPlanificadorAMedicoInexistenteDebeDevolver404() throws Exception {
        mockMvc.perform(put("/api/medico/gestionarPlanificador/999/true")
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isNotFound());
    }

    @Test
    void planificadorNoPuedeAsignarPlanificadores() throws Exception {
        mockMvc.perform(put("/api/medico/gestionarPlanificador/{id}/true", idDe("medico2@cuadramed.es"))
                        .header("Authorization", tokenPlanificador()))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminQuitaPlanificadorYElMedicoConservaSoloElRolMedico() throws Exception {
        Long id = idDe("medico2@cuadramed.es");

        mockMvc.perform(put("/api/medico/gestionarPlanificador/{id}/true", id)
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isNoContent());

        mockMvc.perform(put("/api/medico/gestionarPlanificador/{id}/false", id)
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "email": "medico2@cuadramed.es", "password": "medico123" }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol", hasItem("MEDICO")))
                .andExpect(jsonPath("$.rol", not(hasItem("PLANIFICADOR"))));
    }

    @Test
    void listarMedicosDebeDevolverListaJSON() throws Exception {
        mockMvc.perform(get("/api/medico")
                        .header("Authorization", tokenPlanificador()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    void altaMedicoExitosoDebeDevolverElMedicoCreado() throws Exception {
        String jsonPeticion = """
            {
              "nombre": "Dr. Carlos Ruiz",
              "especialidad": "URGENCIAS",
              "email": "carlos.ruiz@cuadramed.es",
              "contrasena": "medico123",
              "telefono": "655443322"
            }
            """;

        mockMvc.perform(post("/api/medico/alta")
                        .header("Authorization", tokenPlanificador())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonPeticion))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.email").value("carlos.ruiz@cuadramed.es"))
                .andExpect(jsonPath("$.nombre").value("Dr. Carlos Ruiz"))
                .andExpect(jsonPath("$.token").doesNotExist());


        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "email": "carlos.ruiz@cuadramed.es", "password": "medico123" }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol", hasItem("MEDICO")));
    }

    @Test
    void bajaMedicoExistenteDebeDevolver204NoContent() throws Exception {
        mockMvc.perform(put("/api/medico/3/baja")
                        .header("Authorization", tokenPlanificador()))
                .andExpect(status().isNoContent());
    }

    @Test
    void bajaMedicoInexistenteDebeDevolver404NotFound() throws Exception {
        mockMvc.perform(put("/api/medico/999/baja")
                        .header("Authorization", tokenPlanificador()))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    void medicoSinRolPlanificadorNoPuedeListarMedicos() throws Exception {
        mockMvc.perform(get("/api/medico")
                        .header("Authorization", tokenMedico()))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminDaDeBajaUnMedicoYDejaDeAparecerEntreLosActivos() throws Exception {
        mockMvc.perform(put("/api/medico/{id}/baja", idDe("medico2@cuadramed.es"))
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/medico/activo")
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].email", not(hasItem("medico2@cuadramed.es"))));
    }

    @Test
    void altaMedicoConEmailYaRegistradoDevuelve409ConMensaje() throws Exception {
        mockMvc.perform(post("/api/medico/alta")
                        .header("Authorization", tokenPlanificador())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "nombre": "Otro", "email": "medico@cuadramed.es", "contrasena": "x123", "telefono": "600000000" }
                            """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Ya existe un usuario con el email medico@cuadramed.es"));
    }

    @Test
    void medicoSinRolPlanificadorNoPuedeDarDeBaja() throws Exception {
        mockMvc.perform(put("/api/medico/3/baja")
                        .header("Authorization", tokenMedico()))
                .andExpect(status().isForbidden());
    }

    @Test
    void sinTokenNoSePuedeListarMedicos() throws Exception {
        mockMvc.perform(get("/api/medico"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminConsultaLosDatosDeUnMedico() throws Exception {
        mockMvc.perform(get("/api/medico/{id}", idDe("medico2@cuadramed.es"))
                        .header("Authorization", tokenAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("medico2@cuadramed.es"));
    }

    @Test
    void planificadorEditaLosDatosDeUnMedico() throws Exception {
        mockMvc.perform(put("/api/medico/{id}", idDe("medico2@cuadramed.es"))
                        .header("Authorization", tokenPlanificador())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "nombre": "Pedro Cambiado", "email": "medico2@cuadramed.es", "telefono": "600000000" }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Pedro Cambiado"))
                .andExpect(jsonPath("$.telefono").value("600000000"));
    }

    @Test
    void editarMedicoConEmailDeOtroUsuarioDevuelve409() throws Exception {
        mockMvc.perform(put("/api/medico/{id}", idDe("medico2@cuadramed.es"))
                        .header("Authorization", tokenPlanificador())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "nombre": "Pedro Médico", "email": "medico@cuadramed.es", "telefono": "677889900" }
                            """))
                .andExpect(status().isConflict());
    }

    @Test
    void unMedicoNoPuedeEditarMedicos() throws Exception {
        mockMvc.perform(put("/api/medico/{id}", idDe("medico2@cuadramed.es"))
                        .header("Authorization", tokenMedico())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "nombre": "X", "email": "medico2@cuadramed.es", "telefono": "600000000" }
                            """))
                .andExpect(status().isForbidden());
    }
}
