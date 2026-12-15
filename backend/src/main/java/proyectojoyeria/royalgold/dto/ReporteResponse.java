package proyectojoyeria.royalgold.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record ReporteResponse(
        LocalDate desde, LocalDate hasta, int cantidadVentas, BigDecimal totalVentas,
        long productosConStockBajo, List<VentaDia> ventasPorDia) {
    public record VentaDia(LocalDate fecha, int cantidadVentas, BigDecimal total) {
    }
}
