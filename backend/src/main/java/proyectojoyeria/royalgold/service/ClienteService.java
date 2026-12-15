package proyectojoyeria.royalgold.service;

import proyectojoyeria.royalgold.dto.ClienteRequest;
import proyectojoyeria.royalgold.dto.ClienteResponse;
import proyectojoyeria.royalgold.entity.Cliente;
import proyectojoyeria.royalgold.exception.NoEncontradoException;
import proyectojoyeria.royalgold.repository.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ClienteService {
    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    @Transactional(readOnly = true)
    public List<ClienteResponse> listar() {
        return clienteRepository.findAll().stream().map(this::convertir).toList();
    }

    @Transactional(readOnly = true)
    public ClienteResponse obtener(Long id) {
        return convertir(buscar(id));
    }

    @Transactional
    public ClienteResponse crear(ClienteRequest request) {
        return convertir(clienteRepository.save(aplicar(new Cliente(), request)));
    }

    @Transactional
    public ClienteResponse actualizar(Long id, ClienteRequest request) {
        return convertir(aplicar(buscar(id), request));
    }

    @Transactional
    public void eliminar(Long id) {
        clienteRepository.delete(buscar(id));
    }

    private Cliente buscar(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new NoEncontradoException("Cliente no encontrado."));
    }

    private Cliente aplicar(Cliente cliente, ClienteRequest request) {
        cliente.setNombre(request.nombre().trim());
        cliente.setApellido(request.apellido());
        cliente.setCorreo(request.correo());
        cliente.setTelefono(request.telefono());
        cliente.setDireccion(request.direccion());
        return cliente;
    }

    private ClienteResponse convertir(Cliente cliente) {
        return new ClienteResponse(cliente.getId(), cliente.getNombre(), cliente.getApellido(),
                cliente.getCorreo(), cliente.getTelefono(), cliente.getDireccion());
    }
}
