package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.UsuarioRequest;
import proyectojoyeria.royalgold.dto.UsuarioResponse;
import proyectojoyeria.royalgold.entity.Usuario;
import proyectojoyeria.royalgold.exception.NoEncontradoException;
import proyectojoyeria.royalgold.exception.ReglaNegocioException;
import proyectojoyeria.royalgold.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UsuarioService {
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll().stream().map(this::convertir).toList();
    }

    @Transactional
    public UsuarioResponse crear(UsuarioRequest request) {
        if (request.contrasena() == null || request.contrasena().length() < 8) {
            throw new ReglaNegocioException("La contraseña es obligatoria y debe tener al menos 8 caracteres.");
        }
        validarCorreo(request.correo(), null);
        Usuario usuario = new Usuario();
        aplicar(usuario, request, true);
        return convertir(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioRequest request) {
        Usuario usuario = buscar(id);
        validarCorreo(request.correo(), usuario.getCorreo());
        aplicar(usuario, request, false);
        return convertir(usuario);
    }

    @Transactional
    public void desactivar(Long id, String correoActual) {
        Usuario usuario = buscar(id);
        if (usuario.getCorreo().equalsIgnoreCase(correoActual)) {
            throw new ReglaNegocioException("No puedes desactivar tu propio usuario.");
        }
        usuario.setActivo(false);
    }

    private void aplicar(Usuario usuario, UsuarioRequest request, boolean nuevo) {
        usuario.setNombre(request.nombre().trim());
        usuario.setCorreo(request.correo().trim().toLowerCase());
        usuario.setRol(request.rol());
        if (request.contrasena() != null && !request.contrasena().isBlank()) {
            usuario.setContrasena(passwordEncoder.encode(request.contrasena()));
        }
        if (request.activo() != null || nuevo) {
            usuario.setActivo(request.activo() == null || request.activo());
        }
    }

    private void validarCorreo(String correo, String correoActual) {
        if (usuarioRepository.existsByCorreoIgnoreCase(correo.trim())
                && (correoActual == null || !correoActual.equalsIgnoreCase(correo.trim()))) {
            throw new ReglaNegocioException("Ya existe un usuario con ese correo.");
        }
    }

    private Usuario buscar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new NoEncontradoException("Usuario no encontrado."));
    }

    private UsuarioResponse convertir(Usuario usuario) {
        return new UsuarioResponse(usuario.getId(), usuario.getNombre(), usuario.getCorreo(), usuario.getRol(), usuario.isActivo());
    }
}
