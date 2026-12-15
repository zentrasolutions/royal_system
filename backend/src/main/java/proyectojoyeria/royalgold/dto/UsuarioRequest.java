package proyectojoyeria.royalgold.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import proyectojoyeria.royalgold.entity.Rol;

public record UsuarioRequest(
        @NotBlank @Size(max = 100) String nombre,
        @NotBlank @Email @Size(max = 150) String correo,
        @Size(min = 8, max = 100) String contrasena,
        @NotNull Rol rol,
        Boolean activo) {
}
