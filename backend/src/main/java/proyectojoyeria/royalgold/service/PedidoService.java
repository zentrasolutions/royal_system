package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.PedidoRequest;
import proyectojoyeria.royalgold.dto.PedidoResponse;
import proyectojoyeria.royalgold.entity.DetallePedido;
import proyectojoyeria.royalgold.entity.EstadoPedido;
import proyectojoyeria.royalgold.entity.MovimientoInventario;
import proyectojoyeria.royalgold.entity.Pedido;
import proyectojoyeria.royalgold.entity.TipoMovimiento;
import proyectojoyeria.royalgold.entity.Usuario;
import proyectojoyeria.royalgold.exception.NoEncontradoException;
import proyectojoyeria.royalgold.exception.ReglaNegocioException;
import proyectojoyeria.royalgold.repository.MovimientoInventarioRepository;
import proyectojoyeria.royalgold.repository.PedidoRepository;
import proyectojoyeria.royalgold.repository.ProductoRepository;
import proyectojoyeria.royalgold.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

@Service
public class PedidoService {
    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final MovimientoInventarioRepository movimientoRepository;

    public PedidoService(
            PedidoRepository pedidoRepository, ProductoRepository productoRepository,
            UsuarioRepository usuarioRepository, MovimientoInventarioRepository movimientoRepository) {
        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
        this.movimientoRepository = movimientoRepository;
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listar() {
        return pedidoRepository.findAllByOrderByFechaDesc().stream().map(this::convertir).toList();
    }

    @Transactional
    public PedidoResponse crear(PedidoRequest request, String correoUsuario) {
        Map<Long, Integer> cantidades = Detalles.agrupar(
                request.detalles(), "El pedido debe incluir al menos un producto.");
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correoUsuario)
                .orElseThrow(() -> new NoEncontradoException("Usuario no encontrado."));
        Pedido pedido = new Pedido();
        pedido.setProveedor(request.proveedor().trim());
        pedido.setUsuario(usuario);
        BigDecimal total = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> linea : cantidades.entrySet()) {
            var producto = productoRepository.findById(linea.getKey())
                    .orElseThrow(() -> new NoEncontradoException("Producto " + linea.getKey() + " no encontrado."));
            if (!producto.isActivo()) {
                throw new ReglaNegocioException("El producto " + producto.getNombre() + " está inactivo.");
            }
            BigDecimal subtotal = producto.getPrecioCompra().multiply(BigDecimal.valueOf(linea.getValue()));
            DetallePedido detalle = new DetallePedido();
            detalle.setPedido(pedido);
            detalle.setProducto(producto);
            detalle.setCantidad(linea.getValue());
            detalle.setPrecioUnitario(producto.getPrecioCompra());
            detalle.setSubtotal(subtotal);
            pedido.getDetalles().add(detalle);
            total = total.add(subtotal);
        }
        pedido.setTotal(total);
        return convertir(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoResponse recibir(Long id) {
        Pedido pedido = buscarConBloqueo(id);
        if (pedido.getEstado() != EstadoPedido.PENDIENTE) {
            throw new ReglaNegocioException("Solo se pueden recibir pedidos pendientes.");
        }
        List<MovimientoInventario> movimientos = new ArrayList<>();
        String motivo = "Recepción de pedido #" + pedido.getId() + " - " + pedido.getProveedor();
        List<DetallePedido> detalles = pedido.getDetalles().stream()
                .sorted(Comparator.comparing(detalle -> detalle.getProducto().getId()))
                .toList();
        for (DetallePedido detalle : detalles) {
            var producto = productoRepository.buscarPorIdConBloqueo(detalle.getProducto().getId())
                    .orElseThrow(() -> new NoEncontradoException("Producto no encontrado."));
            producto.setStock(producto.getStock() + detalle.getCantidad());
            movimientos.add(MovimientoInventario.de(
                    producto, pedido.getUsuario(), TipoMovimiento.ENTRADA, detalle.getCantidad(), motivo));
        }
        pedido.setEstado(EstadoPedido.RECIBIDO);
        movimientoRepository.saveAll(movimientos);
        return convertir(pedido);
    }

    @Transactional
    public PedidoResponse cancelar(Long id) {
        Pedido pedido = buscarConBloqueo(id);
        if (pedido.getEstado() != EstadoPedido.PENDIENTE) {
            throw new ReglaNegocioException("Solo se pueden cancelar pedidos pendientes.");
        }
        pedido.setEstado(EstadoPedido.CANCELADO);
        return convertir(pedido);
    }

    private Pedido buscarConBloqueo(Long id) {
        return pedidoRepository.buscarPorIdConBloqueo(id)
                .orElseThrow(() -> new NoEncontradoException("Pedido no encontrado."));
    }

    private PedidoResponse convertir(Pedido pedido) {
        List<PedidoResponse.DetalleResponse> detalles = pedido.getDetalles().stream()
                .map(detalle -> new PedidoResponse.DetalleResponse(
                        detalle.getProducto().getId(), detalle.getProducto().getNombre(), detalle.getCantidad(),
                        detalle.getPrecioUnitario(), detalle.getSubtotal()))
                .toList();
        return new PedidoResponse(pedido.getId(), pedido.getFecha(), pedido.getProveedor(),
                pedido.getEstado(), pedido.getTotal(), pedido.getUsuario().getId(), detalles);
    }
}
