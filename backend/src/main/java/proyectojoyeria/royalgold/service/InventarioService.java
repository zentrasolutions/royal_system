package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.AjusteInventarioRequest;
import proyectojoyeria.royalgold.dto.MovimientoResponse;
import proyectojoyeria.royalgold.entity.MovimientoInventario;
import proyectojoyeria.royalgold.entity.TipoMovimiento;
import proyectojoyeria.royalgold.entity.Usuario;
import proyectojoyeria.royalgold.exception.NoEncontradoException;
import proyectojoyeria.royalgold.exception.ReglaNegocioException;
import proyectojoyeria.royalgold.repository.MovimientoInventarioRepository;
import proyectojoyeria.royalgold.repository.ProductoRepository;
import proyectojoyeria.royalgold.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InventarioService {
    private final MovimientoInventarioRepository movimientoRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    public InventarioService(
            MovimientoInventarioRepository movimientoRepository,
            ProductoRepository productoRepository,
            UsuarioRepository usuarioRepository) {
        this.movimientoRepository = movimientoRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<MovimientoResponse> listar() {
        return movimientoRepository.findAllByOrderByFechaDesc().stream().map(this::convertir).toList();
    }

    @Transactional
    public MovimientoResponse ajustar(AjusteInventarioRequest request, String correoUsuario) {
        if (request.cambio() == 0) {
            throw new ReglaNegocioException("El cambio de inventario no puede ser cero.");
        }
        var producto = productoRepository.buscarPorIdConBloqueo(request.productoId())
                .orElseThrow(() -> new NoEncontradoException("Producto no encontrado."));
        int nuevoStock = producto.getStock() + request.cambio();
        if (nuevoStock < 0) {
            throw new ReglaNegocioException("El ajuste dejaría el inventario en un valor negativo.");
        }
        producto.setStock(nuevoStock);
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correoUsuario)
                .orElseThrow(() -> new NoEncontradoException("Usuario no encontrado."));
        MovimientoInventario movimiento = MovimientoInventario.de(
                producto, usuario, TipoMovimiento.AJUSTE, request.cambio(), request.motivo().trim());
        return convertir(movimientoRepository.save(movimiento));
    }

    private MovimientoResponse convertir(MovimientoInventario movimiento) {
        return new MovimientoResponse(
                movimiento.getId(), movimiento.getFecha(), movimiento.getTipo(), movimiento.getCantidad(),
                movimiento.getMotivo(), movimiento.getProducto().getId(), movimiento.getProducto().getNombre(),
                movimiento.getUsuario().getId(), movimiento.getUsuario().getNombre());
    }
}
