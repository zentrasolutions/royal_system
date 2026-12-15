package proyectojoyeria.royalgold.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record DetalleRequest(@NotNull Long productoId, @Positive int cantidad) {
}
