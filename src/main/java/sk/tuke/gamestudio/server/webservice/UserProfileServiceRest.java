package sk.tuke.gamestudio.server.webservice;

import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import sk.tuke.gamestudio.service.AuthException;
import sk.tuke.gamestudio.service.UserProfileException;
import sk.tuke.gamestudio.service.UserProfileService;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/profile")
public class UserProfileServiceRest {
    @Autowired
    private UserProfileService userProfileService;

    @GetMapping("/search/{query}")
    public ResponseEntity<List<Map<String, Object>>> searchUsers(@PathVariable String query, HttpSession session) {
        return ResponseEntity.ok(userProfileService.searchUsers(query, getSessionUsername(session)));
    }

    @GetMapping("/themes")
    public ResponseEntity<List<Map<String, Object>>> getBoardThemes() {
        return ResponseEntity.ok(userProfileService.getBoardThemes());
    }

    @GetMapping("/{username}")
    public ResponseEntity<Map<String, Object>> getProfile(@PathVariable String username, HttpSession session) {
        Optional<Map<String, Object>> profile = userProfileService.getProfile(username, getSessionUsername(session));
        if (profile.isPresent()) {
            return ResponseEntity.ok(profile.get());
        }
        return ResponseEntity.notFound().build();
    }

    @PatchMapping("/{username}")
    public ResponseEntity<Map<String, Object>> updateProfile(@PathVariable String username,
                                                             @RequestBody Map<String, Object> updates,
                                                             HttpSession session) {
        requireMatchingSessionUsername(session, username);
        return ResponseEntity.ok(userProfileService.updateProfile(username, updates));
    }

    @PatchMapping("/{username}/role")
    public ResponseEntity<Map<String, Object>> updateUserRole(@PathVariable String username,
                                                              @RequestBody Map<String, Object> updates,
                                                              HttpSession session) {
        String actingUsername = requireSessionUsername(session);
        return ResponseEntity.ok(userProfileService.updateUserRole(
                actingUsername,
                username,
                updates == null ? null : (String) updates.get("role")
        ));
    }

    @GetMapping("/{username}/friends")
    public ResponseEntity<Map<String, Object>> getFriends(@PathVariable String username, HttpSession session) {
        requireMatchingSessionUsername(session, username);
        return ResponseEntity.ok(userProfileService.getFriends(username));
    }

    @PostMapping("/{username}/friends/{targetUsername}")
    public ResponseEntity<Map<String, Object>> requestFriend(@PathVariable String username,
                                                             @PathVariable String targetUsername,
                                                             HttpSession session) {
        requireMatchingSessionUsername(session, username);
        return ResponseEntity.ok(userProfileService.requestFriend(username, targetUsername));
    }

    @PostMapping("/{username}/friends/{requesterUsername}/accept")
    public ResponseEntity<Map<String, Object>> acceptFriend(@PathVariable String username,
                                                            @PathVariable String requesterUsername,
                                                            HttpSession session) {
        requireMatchingSessionUsername(session, username);
        return ResponseEntity.ok(userProfileService.acceptFriend(username, requesterUsername));
    }

    @DeleteMapping("/{username}/friends/{targetUsername}")
    public ResponseEntity<Map<String, Object>> removeFriend(@PathVariable String username,
                                                            @PathVariable String targetUsername,
                                                            HttpSession session) {
        requireMatchingSessionUsername(session, username);
        return ResponseEntity.ok(userProfileService.removeFriend(username, targetUsername));
    }

    @PostMapping("/{username}/achievements/sync")
    public ResponseEntity<Map<String, Object>> syncAchievements(@PathVariable String username, HttpSession session) {
        requireMatchingSessionUsername(session, username);
        userProfileService.syncAchievements(username);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    private String getSessionUsername(HttpSession session) {
        Object username = session.getAttribute(AuthServiceRest.SESSION_USERNAME);
        return username instanceof String ? (String) username : null;
    }

    private String requireSessionUsername(HttpSession session) {
        String sessionUsername = getSessionUsername(session);
        if (sessionUsername == null || sessionUsername.isBlank()) {
            throw new AuthException("Login is required");
        }
        return sessionUsername;
    }

    private void requireMatchingSessionUsername(HttpSession session, String username) {
        String sessionUsername = requireSessionUsername(session);
        if (!sessionUsername.equalsIgnoreCase(username)) {
            throw new AuthException("You can only modify your own profile");
        }
    }

    @ExceptionHandler(AuthException.class)
    public ResponseEntity<Map<String, Object>> handleAuthException(AuthException exception) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", false);
        body.put("message", exception.getMessage());
        return ResponseEntity.badRequest().body(body);
    }

    @ExceptionHandler(UserProfileException.class)
    public ResponseEntity<Map<String, Object>> handleUserProfileException(UserProfileException exception) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", false);
        body.put("message", exception.getMessage());
        return ResponseEntity.badRequest().body(body);
    }
}
