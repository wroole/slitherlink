package sk.tuke.gamestudio.server.webservice;

import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import sk.tuke.gamestudio.service.AuthException;
import sk.tuke.gamestudio.service.BoardTemplateException;
import sk.tuke.gamestudio.service.BoardTemplateService;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/boards")
public class BoardTemplateServiceRest {
    @Autowired
    private BoardTemplateService boardTemplateService;

    @Autowired
    private HttpSession session;

    @GetMapping("/mine/{username}")
    public List<Map<String, Object>> getMine(@PathVariable String username) {
        requireMatchingSessionUsername(username);
        return boardTemplateService.getBoardsForAuthor(username, username);
    }

    @GetMapping("/shared/{username}")
    public List<Map<String, Object>> getShared(@PathVariable String username) {
        requireMatchingSessionUsername(username);
        return boardTemplateService.getSharedBoards(username);
    }

    @GetMapping("/approved")
    public List<Map<String, Object>> getApproved() {
        return boardTemplateService.getApprovedBoards();
    }

    @GetMapping("/review/{username}")
    public List<Map<String, Object>> getReviewQueue(@PathVariable String username) {
        requireMatchingSessionUsername(username);
        return boardTemplateService.getReviewQueue(username);
    }

    @PostMapping("/{username}")
    public Map<String, Object> createBoard(@PathVariable String username, @RequestBody Map<String, Object> payload) {
        requireMatchingSessionUsername(username);
        return boardTemplateService.createBoard(username, payload);
    }

    @PatchMapping("/{username}/{publicId}")
    public Map<String, Object> updateBoard(@PathVariable String username,
                                           @PathVariable String publicId,
                                           @RequestBody Map<String, Object> payload) {
        requireMatchingSessionUsername(username);
        return boardTemplateService.updateBoard(username, publicId, payload);
    }

    @DeleteMapping("/{username}/{publicId}")
    public Map<String, Object> deleteBoard(@PathVariable String username, @PathVariable String publicId) {
        requireMatchingSessionUsername(username);
        return boardTemplateService.deleteBoard(username, publicId);
    }

    @PostMapping("/{username}/{publicId}/submit")
    public Map<String, Object> submitBoard(@PathVariable String username, @PathVariable String publicId) {
        requireMatchingSessionUsername(username);
        return boardTemplateService.submitBoard(username, publicId);
    }

    @PostMapping("/{username}/{publicId}/review")
    public Map<String, Object> reviewBoard(@PathVariable String username,
                                           @PathVariable String publicId,
                                           @RequestParam String decision) {
        requireMatchingSessionUsername(username);
        return boardTemplateService.reviewBoard(username, publicId, decision);
    }

    private String getSessionUsername() {
        Object username = session.getAttribute(AuthServiceRest.SESSION_USERNAME);
        return username instanceof String ? (String) username : null;
    }

    private void requireMatchingSessionUsername(String username) {
        String sessionUsername = getSessionUsername();
        if (sessionUsername == null || !sessionUsername.equalsIgnoreCase(username)) {
            throw new AuthException("You can only modify your own boards");
        }
    }

    @ExceptionHandler({BoardTemplateException.class, AuthException.class})
    public ResponseEntity<Map<String, Object>> handleBoardException(RuntimeException exception) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", false);
        body.put("message", exception.getMessage());
        return ResponseEntity.badRequest().body(body);
    }
}
