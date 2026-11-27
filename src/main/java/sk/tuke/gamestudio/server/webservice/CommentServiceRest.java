package sk.tuke.gamestudio.server.webservice;

import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import sk.tuke.gamestudio.entity.Comment;
import sk.tuke.gamestudio.service.AuthService;
import sk.tuke.gamestudio.service.CommentService;

import java.util.List;

@RestController
@RequestMapping("/api/comment")
public class CommentServiceRest {

    @Autowired
    private CommentService commentService;
    @Autowired
    private HttpSession session;
    @Autowired
    private AuthService authService;

    @PostMapping
    public void addComment(@RequestBody Comment comment) {
        String player = comment.getPlayer();
        if (player == null || player.isBlank()) {
            comment.setPlayer("Anonymous");
            comment.setVerified(false);
        } else {
            comment.setPlayer(player.trim());
            comment.setVerified(matchesSessionUser(comment.getPlayer()));
        }
        commentService.addComment(comment);
    }

    @GetMapping("/{game}")
    public List<Comment> getComments(@PathVariable String game) {
        return commentService.getComments(game);
    }

    private boolean matchesSessionUser(String player) {
        Object username = session.getAttribute(AuthServiceRest.SESSION_USERNAME);
        if (!(username instanceof String sessionUsername)) {
            return false;
        }

        if (!sessionUsername.equalsIgnoreCase(player)) {
            return false;
        }

        return authService.isUsernameTaken(sessionUsername);
    }
}
