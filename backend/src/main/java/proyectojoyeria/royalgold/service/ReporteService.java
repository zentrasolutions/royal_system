package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.ReporteResponse;
import proyectojoyeria.royalgold.entity.Venta;
import proyectojoyeria.royalgold.exception.ReglaNegocioException;
import proyectojoyeria.royalgold.repository.ProductoRepository;
import proyectojoyeria.royalgold.repository.VentaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
public class ReporteService {
    private final VentaRepository ventaRepository;
    private final ProductoRepository productoRepository;

    public ReporteService(VentaRepository ventaRepository, ProductoRepository productoRepository) {
        this.ventaRepository = ventaRepository;
        this.productoRepository = productoRepository;
    }

    @Transactional(readOnly = true)
    public ReporteResponse resumen(LocalDate desde, LocalDate hasta) {
        if (desde.isAfter(hasta)) {
            throw new ReglaNegocioException("La fecha inicial no puede ser posterior a la fecha final.");
        }
        var ventas = ventaRepository.findByFechaBetweenOrderByFechaDesc(
                desde.atStartOfDay(), hasta.atTime(LocalTime.MAX));
        BigDecimal total = ventas.stream().map(Venta::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<LocalDate, ReporteResponse.VentaDia> ventasPorDia = new TreeMap<>();
        for (var venta : ventas) {
            LocalDate fecha = venta.getFecha().toLocalDate();
            ReporteResponse.VentaDia dia = ventasPorDia.getOrDefault(
                    fecha, new ReporteResponse.VentaDia(fecha, 0, BigDecimal.ZERO));
            ventasPorDia.put(fecha, new ReporteResponse.VentaDia(
                    fecha, dia.cantidadVentas() + 1, dia.total().add(venta.getTotal())));
        }
        long stockBajo = productoRepository.contarConStockBajo();
        return new ReporteResponse(desde, hasta, ventas.size(), total, stockBajo, List.copyOf(ventasPorDia.values()));
    }
}
