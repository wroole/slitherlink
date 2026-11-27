package sk.tuke.gamestudio.server.webservice;

import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import sk.tuke.gamestudio.entity.AppUser;
import sk.tuke.gamestudio.service.AuthException;
import sk.tuke.gamestudio.service.AuthService;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthServiceRest {

    public static final String SESSION_USERNAME = "authenticatedUsername";
    public static final String SESSION_EMAIL = "authenticatedEmail";

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody AppUser user, HttpSession session) {
        authService.register(user);
        rememberUser(session, user.getUsername(), user.getEmail());

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", true);
        body.put("username", user.getUsername());
        body.put("email", user.getEmail());
        body.put("profile", authService.getProfile(user.getUsername()).orElse(null));
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody AppUser user, HttpSession session) {
        Optional<AppUser> authenticated = authService.login(user.getUsername(), user.getPassword());
        if (authenticated.isPresent()) {
            rememberUser(session, authenticated.get().getUsername(), authenticated.get().getEmail());

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("ok", true);
            body.put("username", authenticated.get().getUsername());
            body.put("email", authenticated.get().getEmail());
            body.put("profile", authService.getProfile(authenticated.get().getUsername()).orElse(null));
            return ResponseEntity.ok(body);
        }
        return ResponseEntity.badRequest().body(Map.of("ok", false, "message", "Login failed"));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(HttpSession session) {
        session.removeAttribute(SESSION_USERNAME);
        session.removeAttribute(SESSION_EMAIL);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @GetMapping("/session")
    public ResponseEntity<Map<String, Object>> currentSession(HttpSession session) {
        Object username = session.getAttribute(SESSION_USERNAME);
        Object email = session.getAttribute(SESSION_EMAIL);
        if (username instanceof String && email instanceof String) {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("ok", true);
            body.put("username", username);
            body.put("email", email);
            if (username instanceof String) {
                body.put("profile", authService.getProfile((String) username).orElse(null));
            }
            return ResponseEntity.ok(body);
        }

        return ResponseEntity.ok(Map.of("ok", false));
    }

    @GetMapping("/check-username/{username}")
    public ResponseEntity<Map<String, Object>> checkUsername(@PathVariable String username) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("taken", authService.isUsernameTaken(username));
        return ResponseEntity.ok(body);
    }

    private void rememberUser(HttpSession session, String username, String email) {
        session.setAttribute(SESSION_USERNAME, username);
        session.setAttribute(SESSION_EMAIL, email);
    }

    @ExceptionHandler(AuthException.class)
    public ResponseEntity<Map<String, Object>> handleAuthException(AuthException exception) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", false);
        body.put("message", exception.getMessage());
        return ResponseEntity.badRequest().body(body);
    }
}
