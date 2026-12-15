package proyectojoyeria.royalgold.controller;

import proyectojoyeria.royalgold.dto.AuthResponse;
import proyectojoyeria.royalgold.dto.LoginRequest;
import proyectojoyeria.royalgold.dto.UsuarioActualResponse;
import proyectojoyeria.royalgold.entity.Usuario;
import proyectojoyeria.royalgold.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public AuthResponse iniciarSesion(@Valid @RequestBody LoginRequest request) {
        return authService.iniciarSesion(request);
    }

    @GetMapping("/me")
    public UsuarioActualResponse usuarioActual(@AuthenticationPrincipal Usuario usuario) {
        return new UsuarioActualResponse(usuario.getId(), usuario.getNombre(), usuario.getCorreo(), usuario.getRol().name());
    }
}
