package proyectojoyeria.royalgold.dto;

import proyectojoyeria.royalgold.entity.EstadoPedido;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponse(
        Long id, LocalDateTime fecha, String proveedor, EstadoPedido estado, BigDecimal total,
        Long usuarioId, List<DetalleResponse> detalles) {

    public record DetalleResponse(Long productoId, String producto, int cantidad, BigDecimal precioUnitario, BigDecimal subtotal) {
    }
}
