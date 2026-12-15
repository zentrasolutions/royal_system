package proyectojoyeria.royalgold.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ClienteRequest(
        @NotBlank @Size(max = 100) String nombre,
        @Size(max = 100) String apellido,
        @Email @Size(max = 150) String correo,
        @Size(max = 30) String telefono,
        @Size(max = 300) String direccion) {
}
