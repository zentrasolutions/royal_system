package proyectojoyeria.royalgold.dto;

import java.math.BigDecimal;

public record ProductoResponse(
        Long id, String codigo, String nombre, String descripcion, String imagenUrl, BigDecimal precioCompra,
        BigDecimal precioVenta, int stock, int stockMinimo, boolean activo,
        Long categoriaId, String categoria) {
}
