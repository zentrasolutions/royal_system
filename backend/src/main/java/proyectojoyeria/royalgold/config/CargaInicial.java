package proyectojoyeria.royalgold.config;

import proyectojoyeria.royalgold.entity.Categoria;
import proyectojoyeria.royalgold.entity.Producto;
import proyectojoyeria.royalgold.entity.Rol;
import proyectojoyeria.royalgold.entity.Usuario;
import proyectojoyeria.royalgold.repository.CategoriaRepository;
import proyectojoyeria.royalgold.repository.ProductoRepository;
import proyectojoyeria.royalgold.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class CargaInicial implements CommandLineRunner {
    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final PasswordEncoder passwordEncoder;
    private final String nombre;
    private final String correo;
    private final String contrasena;
    private final boolean cargarCatalogo;

    public CargaInicial(
            UsuarioRepository usuarioRepository,
            CategoriaRepository categoriaRepository,
            ProductoRepository productoRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.nombre:}") String nombre,
            @Value("${app.admin.correo:}") String correo,
            @Value("${app.admin.contrasena:}") String contrasena,
            @Value("${app.seed.catalogo:true}") boolean cargarCatalogo) {
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
        this.passwordEncoder = passwordEncoder;
        this.nombre = nombre;
        this.correo = correo;
        this.contrasena = contrasena;
        this.cargarCatalogo = cargarCatalogo;
    }

    @Override
    public void run(String... args) {
        crearAdministrador();
        if (cargarCatalogo) {
            cargarCatalogo();
        }
    }

    private void crearAdministrador() {
        if (nombre.isBlank() && correo.isBlank() && contrasena.isBlank()) {
            return;
        }
        if (nombre.isBlank() || correo.isBlank() || contrasena.length() < 8) {
            throw new IllegalStateException("Configura ADMIN_NOMBRE, ADMIN_CORREO y ADMIN_CONTRASENA (mínimo 8 caracteres).");
        }
        if (usuarioRepository.existsByCorreoIgnoreCase(correo)) {
            return;
        }
        Usuario administrador = new Usuario();
        administrador.setNombre(nombre);
        administrador.setCorreo(correo.trim().toLowerCase());
        administrador.setContrasena(passwordEncoder.encode(contrasena));
        administrador.setRol(Rol.ADMIN);
        administrador.setActivo(true);
        usuarioRepository.save(administrador);
    }

    // Productos reales de la tienda. Solo se crean los que aún no existen (por código),
    // así que reiniciar el servidor no duplica ni pisa lo que edites en el panel.
    private void cargarCatalogo() {
        Categoria pulseras = categoriaRepository.findAllByOrderByNombreAsc().stream()
                .filter(c -> c.getNombre().equalsIgnoreCase("Pulseras"))
                .findFirst()
                .orElseGet(() -> {
                    Categoria nueva = new Categoria();
                    nueva.setNombre("Pulseras");
                    nueva.setDescripcion("Pulseras en oro, plata y acero para hombre y mujer");
                    nueva.setActiva(true);
                    return categoriaRepository.save(nueva);
                });

        crearProducto(pulseras, "PUL-ORO14-001", "Pulsera de oro 14k", 180,
                "Pulsera de oro de 14 quilates con eslabones planos tipo cubana y acabado texturizado que juega con la luz. "
                        + "Ligera, cómoda y con un brillo dorado muy elegante. Perfecta para uso diario o para regalar.",
                "/productos/pulsera-oro-14k.jpg");
        crearProducto(pulseras, "PUL-PLA-MON-001", "Pulsera de plata Mónaco", 120,
                "Pulsera de plata con eslabones estilo Mónaco, delgada y liviana, de aspecto fino y moderno. "
                        + "Ideal para uso diario y para combinar con otras pulseras o con tu reloj.",
                "/productos/pulsera-plata-monaco.jpg");
        crearProducto(pulseras, "PUL-LAC-001", "Pulsera Lacoste", 420,
                "Pulsera Lacoste de eslabones articulados con paneles texturizados y acabado plateado. "
                        + "Diseño sobrio y deportivo, cómoda en la muñeca. Se entrega en su caja Lacoste, lista para regalo.",
                "/productos/pulsera-lacoste.jpg");
        crearProducto(pulseras, "PUL-PLA-001", "Pulsera de plata", 200,
                "Pulsera de plata con eslabones tipo cubana, de grosor medio y acabado pulido. "
                        + "Un clásico versátil que va con cualquier look, casual o formal.",
                "/productos/pulsera-plata.jpg");
        crearProducto(pulseras, "PUL-PLA-LOM-001", "Pulsera de plata lomo de corvina", 380,
                "Pulsera de plata estilo lomo de corvina, con eslabones gruesos y compactos que le dan mucha presencia. "
                        + "Pieza robusta, de brillo intenso y buen acabado, para quien busca una pulsera con carácter.",
                "/productos/pulsera-plata-lomo-corvina.jpg");
    }

    private void crearProducto(Categoria categoria, String codigo, String nombre, int precio,
                               String descripcion, String imagenUrl) {
        if (productoRepository.existsByCodigoIgnoreCase(codigo)) {
            return;
        }
        Producto producto = new Producto();
        producto.setCodigo(codigo);
        producto.setNombre(nombre);
        producto.setDescripcion(descripcion);
        producto.setImagenUrl(imagenUrl);
        producto.setPrecioVenta(BigDecimal.valueOf(precio));
        // Precio de compra pendiente: edítalo en Admin > Productos para que los reportes de ganancia sean reales.
        producto.setPrecioCompra(BigDecimal.ZERO);
        producto.setStock(1);
        producto.setStockMinimo(0);
        producto.setActivo(true);
        producto.setCategoria(categoria);
        productoRepository.save(producto);
    }
}
