package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.VentaRequest;
import proyectojoyeria.royalgold.dto.VentaResponse;
import proyectojoyeria.royalgold.entity.DetalleVenta;
import proyectojoyeria.royalgold.entity.MovimientoInventario;
import proyectojoyeria.royalgold.entity.TipoMovimiento;
import proyectojoyeria.royalgold.entity.Usuario;
import proyectojoyeria.royalgold.entity.Venta;
import proyectojoyeria.royalgold.exception.NoEncontradoException;
import proyectojoyeria.royalgold.exception.ReglaNegocioException;
import proyectojoyeria.royalgold.repository.ClienteRepository;
import proyectojoyeria.royalgold.repository.MovimientoInventarioRepository;
import proyectojoyeria.royalgold.repository.ProductoRepository;
import proyectojoyeria.royalgold.repository.UsuarioRepository;
import proyectojoyeria.royalgold.repository.VentaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class VentaService {
    private final VentaRepository ventaRepository;
    private final ProductoRepository productoRepository;
    private final ClienteRepository clienteRepository;
    private final UsuarioRepository usuarioRepository;
    private final MovimientoInventarioRepository movimientoRepository;

    public VentaService(
            VentaRepository ventaRepository, ProductoRepository productoRepository,
            ClienteRepository clienteRepository, UsuarioRepository usuarioRepository,
            MovimientoInventarioRepository movimientoRepository) {
        this.ventaRepository = ventaRepository;
        this.productoRepository = productoRepository;
        this.clienteRepository = clienteRepository;
        this.usuarioRepository = usuarioRepository;
        this.movimientoRepository = movimientoRepository;
    }

    @Transactional(readOnly = true)
    public List<VentaResponse> listar() {
        return ventaRepository.findAllByOrderByFechaDesc().stream().map(this::convertir).toList();
    }

    @Transactional(readOnly = true)
    public VentaResponse obtener(Long id) {
        return convertir(ventaRepository.findById(id)
                .orElseThrow(() -> new NoEncontradoException("Venta no encontrada.")));
    }

    @Transactional
    public VentaResponse crear(VentaRequest request, String correoUsuario) {
        Map<Long, Integer> cantidades = Detalles.agrupar(
                request.detalles(), "La venta debe incluir al menos un producto.");
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correoUsuario)
                .orElseThrow(() -> new NoEncontradoException("Usuario no encontrado."));
        Venta venta = new Venta();
        venta.setUsuario(usuario);
        if (request.clienteId() != null) {
            venta.setCliente(clienteRepository.findById(request.clienteId())
                    .orElseThrow(() -> new NoEncontradoException("Cliente no encontrado.")));
        }

        BigDecimal total = BigDecimal.ZERO;
        List<MovimientoInventario> movimientos = new ArrayList<>();
        for (Map.Entry<Long, Integer> linea : cantidades.entrySet()) {
            var producto = productoRepository.buscarPorIdConBloqueo(linea.getKey())
                    .orElseThrow(() -> new NoEncontradoException("Producto " + linea.getKey() + " no encontrado."));
            if (!producto.isActivo()) {
                throw new ReglaNegocioException("El producto " + producto.getNombre() + " está inactivo.");
            }
            if (producto.getStock() < linea.getValue()) {
                throw new ReglaNegocioException("Inventario insuficiente para " + producto.getNombre() + ".");
            }
            BigDecimal subtotal = producto.getPrecioVenta().multiply(BigDecimal.valueOf(linea.getValue()));
            DetalleVenta detalle = new DetalleVenta();
            detalle.setVenta(venta);
            detalle.setProducto(producto);
            detalle.setCantidad(linea.getValue());
            detalle.setPrecioUnitario(producto.getPrecioVenta());
            detalle.setSubtotal(subtotal);
            venta.getDetalles().add(detalle);
            total = total.add(subtotal);
            producto.setStock(producto.getStock() - linea.getValue());
            movimientos.add(MovimientoInventario.de(
                    producto, usuario, TipoMovimiento.SALIDA, linea.getValue(), "Venta"));
        }
        venta.setTotal(total);
        Venta guardada = ventaRepository.save(venta);
        movimientos.forEach(movimiento -> movimiento.setMotivo("Venta #" + guardada.getId()));
        movimientoRepository.saveAll(movimientos);
        return convertir(guardada);
    }

    private VentaResponse convertir(Venta venta) {
        List<VentaResponse.DetalleResponse> detalles = venta.getDetalles().stream()
                .map(detalle -> new VentaResponse.DetalleResponse(
                        detalle.getProducto().getId(), detalle.getProducto().getNombre(), detalle.getCantidad(),
                        detalle.getPrecioUnitario(), detalle.getSubtotal()))
                .toList();
        return new VentaResponse(
                venta.getId(), venta.getFecha(), venta.getTotal(),
                venta.getCliente() == null ? null : venta.getCliente().getId(),
                venta.getCliente() == null ? null : venta.getCliente().getNombre(),
                venta.getUsuario().getId(), venta.getUsuario().getNombre(), detalles);
    }
}
