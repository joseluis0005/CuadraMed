package com.ujaen.cuadramed.seguridad;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@Configuration
@EnableMethodSecurity
@ConditionalOnProperty(name = "cuadramed.seguridad.desactivada", havingValue = "false", matchIfMissing = true)
public class ConfigSeguridadMetodos {
}