package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.AuthResponse;
import proyectojoyeria.royalgold.dto.LoginRequest;
import proyectojoyeria.royalgold.entity.Usuario;
import proyectojoyeria.royalgold.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public AuthResponse iniciarSesion(LoginRequest request) {
        var autenticacion = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.correo(), request.contrasena()));
        Usuario usuario = (Usuario) autenticacion.getPrincipal();
        return new AuthResponse(
                jwtService.crearToken(usuario), "Bearer", usuario.getId(),
                usuario.getNombre(), usuario.getCorreo(), usuario.getRol().name());
    }
}
