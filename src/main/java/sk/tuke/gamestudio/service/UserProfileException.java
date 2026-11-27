package sk.tuke.gamestudio.service;

public class UserProfileException extends RuntimeException {
    public UserProfileException(String message) {
        super(message);
    }

    public UserProfileException(String message, Throwable cause) {
        super(message, cause);
    }
}
