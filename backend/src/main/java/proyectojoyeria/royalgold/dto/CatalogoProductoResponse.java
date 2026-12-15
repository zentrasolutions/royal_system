package proyectojoyeria.royalgold.dto;

import java.math.BigDecimal;

public record CatalogoProductoResponse(
        Long id, String codigo, String nombre, String descripcion, String imagenUrl, BigDecimal precioVenta,
        boolean disponible, Long categoriaId, String categoria) {
}
