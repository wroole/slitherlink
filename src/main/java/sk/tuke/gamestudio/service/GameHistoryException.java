package sk.tuke.gamestudio.service;

public class GameHistoryException extends RuntimeException {
    public GameHistoryException(String message) {
        super(message);
    }

    public GameHistoryException(String message, Throwable cause) {
        super(message, cause);
    }
}
