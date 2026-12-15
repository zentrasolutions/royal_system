package proyectojoyeria.royalgold.dto;

import jakarta.validation.Valid;

import java.util.List;

public record VentaRequest(Long clienteId, @Valid List<DetalleRequest> detalles) {
}
