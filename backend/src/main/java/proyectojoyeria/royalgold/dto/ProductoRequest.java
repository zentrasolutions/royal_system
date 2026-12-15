package proyectojoyeria.royalgold.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProductoRequest(
        @NotBlank @Size(max = 50) String codigo,
        @NotBlank @Size(max = 150) String nombre,
        @Size(max = 1000) String descripcion,
        @Size(max = 500) String imagenUrl,
        @NotNull @PositiveOrZero BigDecimal precioCompra,
        @NotNull @PositiveOrZero BigDecimal precioVenta,
        @PositiveOrZero int stockMinimo,
        @NotNull Long categoriaId,
        Boolean activo) {
}
