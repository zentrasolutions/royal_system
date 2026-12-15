package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.DetalleRequest;
import proyectojoyeria.royalgold.exception.ReglaNegocioException;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;

final class Detalles {
    private Detalles() {
    }

    // TreeMap: los productos se bloquean siempre en el mismo orden para evitar deadlocks.
    static Map<Long, Integer> agrupar(List<DetalleRequest> detalles, String mensajeVacio) {
        if (detalles == null || detalles.isEmpty()) {
            throw new ReglaNegocioException(mensajeVacio);
        }
        Map<Long, Integer> cantidades = new TreeMap<>();
        for (DetalleRequest detalle : detalles) {
            if (detalle == null || detalle.productoId() == null || detalle.cantidad() <= 0) {
                throw new ReglaNegocioException("Cada detalle requiere un producto y una cantidad positiva.");
            }
            cantidades.merge(detalle.productoId(), detalle.cantidad(), Integer::sum);
        }
        return cantidades;
    }
}
