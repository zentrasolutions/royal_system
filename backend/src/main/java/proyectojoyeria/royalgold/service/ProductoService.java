package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.CatalogoProductoResponse;
import proyectojoyeria.royalgold.dto.ProductoRequest;
import proyectojoyeria.royalgold.dto.ProductoResponse;
import proyectojoyeria.royalgold.entity.Categoria;
import proyectojoyeria.royalgold.entity.Producto;
import proyectojoyeria.royalgold.exception.NoEncontradoException;
import proyectojoyeria.royalgold.exception.ReglaNegocioException;
import proyectojoyeria.royalgold.repository.CategoriaRepository;
import proyectojoyeria.royalgold.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductoService {
    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoService(ProductoRepository productoRepository, CategoriaRepository categoriaRepository) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar(boolean soloActivos) {
        List<Producto> productos = soloActivos
                ? productoRepository.findByActivoTrueOrderByNombreAsc()
                : productoRepository.findAllByOrderByNombreAsc();
        return productos.stream().map(this::convertir).toList();
    }

    @Transactional(readOnly = true)
    public List<CatalogoProductoResponse> listarCatalogo() {
        return productoRepository.findByActivoTrueOrderByNombreAsc().stream()
                .map(producto -> new CatalogoProductoResponse(
                        producto.getId(), producto.getCodigo(), producto.getNombre(), producto.getDescripcion(),
                        producto.getImagenUrl(), producto.getPrecioVenta(), producto.getStock() > 0,
                        producto.getCategoria().getId(), producto.getCategoria().getNombre()))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(Long id) {
        return convertir(buscar(id));
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest request) {
        if (productoRepository.existsByCodigoIgnoreCase(request.codigo().trim())) {
            throw new ReglaNegocioException("Ya existe un producto con ese código.");
        }
        Producto producto = new Producto();
        aplicar(producto, request, true);
        return convertir(productoRepository.save(producto));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        Producto producto = buscar(id);
        if (productoRepository.existsByCodigoIgnoreCase(request.codigo().trim())
                && !producto.getCodigo().equalsIgnoreCase(request.codigo().trim())) {
            throw new ReglaNegocioException("Ya existe un producto con ese código.");
        }
        aplicar(producto, request, false);
        return convertir(producto);
    }

    @Transactional
    public void eliminar(Long id) {
        Producto producto = buscar(id);
        producto.setActivo(false);
    }

    private void aplicar(Producto producto, ProductoRequest request, boolean nuevo) {
        Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new NoEncontradoException("Categoría no encontrada."));
        producto.setCodigo(request.codigo().trim());
        producto.setNombre(request.nombre().trim());
        producto.setDescripcion(request.descripcion());
        producto.setImagenUrl(request.imagenUrl() == null || request.imagenUrl().isBlank() ? null : request.imagenUrl().trim());
        producto.setPrecioCompra(request.precioCompra());
        producto.setPrecioVenta(request.precioVenta());
        producto.setStockMinimo(request.stockMinimo());
        producto.setCategoria(categoria);
        if (request.activo() != null || nuevo) {
            producto.setActivo(request.activo() == null || request.activo());
        }
        if (nuevo) {
            producto.setStock(0);
        }
    }

    private Producto buscar(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new NoEncontradoException("Producto no encontrado."));
    }

    private ProductoResponse convertir(Producto producto) {
        return new ProductoResponse(
                producto.getId(), producto.getCodigo(), producto.getNombre(), producto.getDescripcion(),
                producto.getImagenUrl(), producto.getPrecioCompra(), producto.getPrecioVenta(), producto.getStock(),
                producto.getStockMinimo(), producto.isActivo(), producto.getCategoria().getId(),
                producto.getCategoria().getNombre());
    }
}
