package proyectojoyeria.royalgold.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record VentaResponse(
        Long id, LocalDateTime fecha, BigDecimal total, Long clienteId, String cliente,
        Long usuarioId, String usuario, List<DetalleResponse> detalles) {

    public record DetalleResponse(Long productoId, String producto, int cantidad, BigDecimal precioUnitario, BigDecimal subtotal) {
    }
}
