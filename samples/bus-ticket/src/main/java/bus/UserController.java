package bus;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
class UserController {
    record Form(@Email @NotBlank String email, @Size(min = 8, max = 72, message = "8 letters or more") String password) {}
    record User(long id, String hash, String role) {}
    record Token(String token) {}

    private final JdbcClient db;
    private final PasswordEncoder passwords;
    private final JwtEncoder tokens;
    private final Clock clock;
    private final String dummy;                     // so an unknown email takes just as long

    UserController(JdbcClient db, PasswordEncoder passwords, JwtEncoder tokens, Clock clock) {
        this.db = db; this.passwords = passwords; this.tokens = tokens; this.clock = clock;
        this.dummy = passwords.encode("nobody");
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    void register(@Valid @RequestBody Form f) {
        try {
            db.sql("INSERT INTO users (email, hash) VALUES (lower(:email), :hash)")
                .param("email", f.email()).param("hash", passwords.encode(f.password())).update();
        } catch (DuplicateKeyException e) {
            throw new Problems.Refused("This email is taken");
        }
    }

    @PostMapping("/login")
    ResponseEntity<?> login(@RequestBody Form f) {
        var user = db.sql("SELECT id, hash, role FROM users WHERE email = lower(:email)")
            .param("email", f.email()).query(User.class).optional();
        boolean right = passwords.matches(f.password(), user.map(User::hash).orElse(dummy));
        if (!right || user.isEmpty())
            return ResponseEntity.status(401).body(ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, "Email or password is wrong"));

        var now = clock.instant();
        var claims = JwtClaimsSet.builder().subject("" + user.get().id()).claim("scope", List.of(user.get().role()))
            .issuedAt(now).expiresAt(now.plus(Duration.ofHours(1))).build();
        return ResponseEntity.ok(new Token(tokens.encode(
            JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue()));
    }
}
