package sk.tuke.gamestudio.service;

import sk.tuke.gamestudio.entity.AppUser;
import java.util.Optional;
import java.util.Map;

public interface AuthService {
    void register(AppUser user) throws AuthException;
    Optional<AppUser> login(String username, String password) throws AuthException;
    Optional<Map<String, Object>> getProfile(String username) throws AuthException;
    boolean isUsernameTaken(String username) throws AuthException;
    void reset() throws AuthException;
}
