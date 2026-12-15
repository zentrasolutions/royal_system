package proyectojoyeria.royalgold.dto;

import proyectojoyeria.royalgold.entity.TipoMovimiento;

import java.time.LocalDateTime;

public record MovimientoResponse(
        Long id, LocalDateTime fecha, TipoMovimiento tipo, int cantidad, String motivo,
        Long productoId, String producto, Long usuarioId, String usuario) {
}
