package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.CategoriaRequest;
import proyectojoyeria.royalgold.dto.CategoriaResponse;
import proyectojoyeria.royalgold.entity.Categoria;
import proyectojoyeria.royalgold.exception.NoEncontradoException;
import proyectojoyeria.royalgold.exception.ReglaNegocioException;
import proyectojoyeria.royalgold.repository.CategoriaRepository;
import proyectojoyeria.royalgold.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {
    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, ProductoRepository productoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categoriaRepository.findAllByOrderByNombreAsc().stream().map(this::convertir).toList();
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listarActivas() {
        return categoriaRepository.findByActivaTrueOrderByNombreAsc().stream().map(this::convertir).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse obtener(Long id) {
        return convertir(buscar(id));
    }

    @Transactional
    public CategoriaResponse crear(CategoriaRequest request) {
        if (categoriaRepository.existsByNombreIgnoreCase(request.nombre().trim())) {
            throw new ReglaNegocioException("Ya existe una categoría con ese nombre.");
        }
        Categoria categoria = new Categoria();
        aplicar(categoria, request, true);
        return convertir(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaResponse actualizar(Long id, CategoriaRequest request) {
        Categoria categoria = buscar(id);
        boolean nombreDuplicado = categoriaRepository.existsByNombreIgnoreCase(request.nombre().trim())
                && !categoria.getNombre().equalsIgnoreCase(request.nombre().trim());
        if (nombreDuplicado) {
            throw new ReglaNegocioException("Ya existe una categoría con ese nombre.");
        }
        aplicar(categoria, request, false);
        return convertir(categoria);
    }

    @Transactional
    public void eliminar(Long id) {
        Categoria categoria = buscar(id);
        if (productoRepository.existsByCategoriaId(id)) {
            throw new ReglaNegocioException("No se puede eliminar una categoría con productos. Desactívala en su lugar.");
        }
        categoriaRepository.delete(categoria);
    }

    private Categoria buscar(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new NoEncontradoException("Categoría no encontrada."));
    }

    private void aplicar(Categoria categoria, CategoriaRequest request, boolean nueva) {
        categoria.setNombre(request.nombre().trim());
        categoria.setDescripcion(request.descripcion());
        if (request.activa() != null || nueva) {
            categoria.setActiva(request.activa() == null || request.activa());
        }
    }

    private CategoriaResponse convertir(Categoria categoria) {
        return new CategoriaResponse(categoria.getId(), categoria.getNombre(), categoria.getDescripcion(), categoria.isActiva());
    }
}
