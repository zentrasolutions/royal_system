package proyectojoyeria.royalgold.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AjusteInventarioRequest(
        @NotNull Long productoId,
        @NotNull Integer cambio,
        @NotBlank @Size(max = 300) String motivo) {
}
