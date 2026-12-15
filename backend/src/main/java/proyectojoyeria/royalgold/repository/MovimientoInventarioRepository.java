package proyectojoyeria.royalgold.repository;

import proyectojoyeria.royalgold.entity.MovimientoInventario;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MovimientoInventarioRepository extends JpaRepository<MovimientoInventario, Long> {
    @EntityGraph(attributePaths = {"producto", "usuario"})
    List<MovimientoInventario> findAllByOrderByFechaDesc();
}
