package proyectojoyeria.royalgold.dto;

import proyectojoyeria.royalgold.entity.Rol;

public record UsuarioResponse(Long id, String nombre, String correo, Rol rol, boolean activo) {
}
