package proyectojoyeria.royalgold.controller;

import proyectojoyeria.royalgold.dto.CatalogoProductoResponse;
import proyectojoyeria.royalgold.dto.CategoriaResponse;
import proyectojoyeria.royalgold.service.CategoriaService;
import proyectojoyeria.royalgold.service.ProductoService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/publico")
public class CatalogoController {
    private final CategoriaService categoriaService;
    private final ProductoService productoService;

    public CatalogoController(CategoriaService categoriaService, ProductoService productoService) {
        this.categoriaService = categoriaService;
        this.productoService = productoService;
    }

    @GetMapping("/categorias")
    public List<CategoriaResponse> categorias() {
        return categoriaService.listarActivas();
    }

    @GetMapping("/productos")
    public List<CatalogoProductoResponse> productos() {
        return productoService.listarCatalogo();
    }
}
