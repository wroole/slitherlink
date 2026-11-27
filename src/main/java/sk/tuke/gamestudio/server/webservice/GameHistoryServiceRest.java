package sk.tuke.gamestudio.server.webservice;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import sk.tuke.gamestudio.entity.GameHistory;
import sk.tuke.gamestudio.service.GameHistoryException;
import sk.tuke.gamestudio.service.GameHistoryService;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/game-history")
public class GameHistoryServiceRest {

    @Autowired
    private GameHistoryService gameHistoryService;

    @PostMapping
    public ResponseEntity<Void> addGameHistory(@RequestBody GameHistory gameHistory) {
        gameHistoryService.addGameHistory(gameHistory);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/{email}")
    public ResponseEntity<List<GameHistory>> getGameHistoryByEmail(@PathVariable String email) {
        List<GameHistory> history = gameHistoryService.getGameHistoryByEmail(email);
        return ResponseEntity.ok(history);
    }

    @DeleteMapping
    public ResponseEntity<Void> resetGameHistory() {
        gameHistoryService.reset();
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(GameHistoryException.class)
    public ResponseEntity<Map<String, Object>> handleGameHistoryException(GameHistoryException exception) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", false);
        body.put("message", exception.getMessage());
        return ResponseEntity.badRequest().body(body);
    }
}
