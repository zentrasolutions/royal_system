package proyectojoyeria.royalgold.controller;

import proyectojoyeria.royalgold.dto.AjusteInventarioRequest;
import proyectojoyeria.royalgold.dto.MovimientoResponse;
import proyectojoyeria.royalgold.service.InventarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/inventario")
public class InventarioController {
    private final InventarioService inventarioService;

    public InventarioController(InventarioService inventarioService) {
        this.inventarioService = inventarioService;
    }

    @GetMapping("/movimientos")
    public List<MovimientoResponse> listarMovimientos() {
        return inventarioService.listar();
    }

    @PostMapping("/ajustes")
    @ResponseStatus(HttpStatus.CREATED)
    public MovimientoResponse ajustar(
            @Valid @RequestBody AjusteInventarioRequest request, @AuthenticationPrincipal UserDetails usuario) {
        return inventarioService.ajustar(request, usuario.getUsername());
    }
}
