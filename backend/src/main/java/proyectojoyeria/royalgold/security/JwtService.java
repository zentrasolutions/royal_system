package proyectojoyeria.royalgold.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {
    private static final Logger log = LoggerFactory.getLogger(JwtService.class);
    private final SecretKey clave;
    private final long expiracionMs;

    public JwtService(
            @Value("${app.jwt.secret:}") String secreto,
            @Value("${app.jwt.expiration-ms:86400000}") long expiracionMs) {
        if (secreto == null || secreto.isBlank()) {
            byte[] aleatorio = new byte[32];
            new SecureRandom().nextBytes(aleatorio);
            this.clave = Keys.hmacShaKeyFor(aleatorio);
            log.warn("JWT_SECRET no está configurado. Los tokens dejarán de ser válidos al reiniciar.");
        } else {
            byte[] bytes = secreto.getBytes(StandardCharsets.UTF_8);
            if (bytes.length < 32) {
                throw new IllegalArgumentException("JWT_SECRET debe tener al menos 32 bytes.");
            }
            this.clave = Keys.hmacShaKeyFor(bytes);
        }
        this.expiracionMs = expiracionMs;
    }

    public String crearToken(UserDetails usuario) {
        Date ahora = new Date();
        return Jwts.builder()
                .subject(usuario.getUsername())
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + expiracionMs))
                .signWith(clave)
                .compact();
    }

    public String obtenerCorreo(String token) {
        return obtenerClaims(token).getSubject();
    }

    public boolean esTokenValido(String token, UserDetails usuario) {
        Claims claims = obtenerClaims(token);
        return claims.getSubject().equalsIgnoreCase(usuario.getUsername())
                && claims.getExpiration().after(new Date())
                && usuario.isEnabled();
    }

    private Claims obtenerClaims(String token) {
        return Jwts.parser().verifyWith(clave).build().parseSignedClaims(token).getPayload();
    }
}
