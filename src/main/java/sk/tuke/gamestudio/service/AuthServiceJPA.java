package sk.tuke.gamestudio.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import sk.tuke.gamestudio.entity.AppUser;
import sk.tuke.gamestudio.entity.UserRole;

import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Transactional
public class AuthServiceJPA implements AuthService {

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void register(AppUser user) {
        validate(user);

        String username = user.getUsername().trim();
        String email = user.getEmail().trim().toLowerCase(Locale.ROOT);

        if (existsByUsername(username)) {
            throw new AuthException("Username is already taken");
        }

        if (existsByEmail(email)) {
            throw new AuthException("Email is already used");
        }

        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setConfirmPassword(null);
        user.setNickname(username);
        user.setAvatar("preset:orbit");
        user.setBoardTheme("classic");
        user.setRole(UserRole.PLAYER);
        user.setCreatedAt(new Date());

        entityManager.persist(user);
    }

    @Override
    public void reset() {
        entityManager.createNamedQuery("Friendship.resetAll").executeUpdate();
        entityManager.createNamedQuery("UserAchievement.resetAll").executeUpdate();
        entityManager.createNamedQuery("AppUser.resetUsers").executeUpdate();
    }

    private boolean existsByUsername(String username) {
        Long count = (Long) entityManager
                .createNamedQuery("AppUser.existsByUsername")
                .setParameter("username", username)
                .getSingleResult();
        return count != null && count > 0;
    }

    private boolean existsByEmail(String email) {
        Long count = (Long) entityManager
                .createNamedQuery("AppUser.existsByEmail")
                .setParameter("email", email)
                .getSingleResult();
        return count != null && count > 0;
    }

    private void validate(AppUser user) {
        if (user == null) {
            throw new AuthException("Request body is required");
        }

        String username = user.getUsername();
        String email = user.getEmail();
        String password = user.getPassword();
        String confirmPassword = user.getConfirmPassword();

        if (username == null || username.isBlank()) {
            throw new AuthException("Username is required");
        }
        if (!username.matches("^[A-Za-z0-9_]{3,24}$")) {
            throw new AuthException("Username can only contain letters, numbers and underscore");
        }

        if (email == null || email.isBlank()) {
            throw new AuthException("Email is required");
        }
        if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
            throw new AuthException("Email is invalid");
        }

        if (password == null || password.isBlank()) {
            throw new AuthException("Password is required");
        }
        if (!isStrongPassword(password)) {
            throw new AuthException("Password must be 8-72 chars and include upper, lower, and number");
        }

        if (confirmPassword == null || !password.equals(confirmPassword)) {
            throw new AuthException("Passwords do not match");
        }
    }

    private boolean isStrongPassword(String password) {
        if (password.length() < 8 || password.length() > 72) {
            return false;
        }

        boolean hasLower = false;
        boolean hasUpper = false;
        boolean hasDigit = false;

        for (char ch : password.toCharArray()) {
            if (Character.isLowerCase(ch)) {
                hasLower = true;
            } else if (Character.isUpperCase(ch)) {
                hasUpper = true;
            } else if (Character.isDigit(ch)) {
                hasDigit = true;
            }
        }

        return hasLower && hasUpper && hasDigit;
    }

    @Override
    public boolean isUsernameTaken(String username) {
        if (username == null || username.isBlank()) {
            return false;
        }
        return existsByUsername(username);
    }

    @Override
    public Optional<AppUser> login(String username, String password) {
        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            throw new AuthException("Username and password are required");
        }

        try {
            AppUser user = (AppUser) entityManager
                    .createNamedQuery("AppUser.getByUsername")
                    .setParameter("username", username)
                    .getSingleResult();

            if (passwordEncoder.matches(password, user.getPassword())) {
                return Optional.of(user);
            } else {
                throw new AuthException("Invalid credentials");
            }
        } catch (jakarta.persistence.NoResultException e) {
            throw new AuthException("Invalid credentials");
        }
    }

    @Override
    public Optional<Map<String, Object>> getProfile(String username) {
        if (username == null || username.isBlank()) {
            throw new AuthException("Username is required");
        }

        try {
            AppUser user = (AppUser) entityManager
                    .createNamedQuery("AppUser.getByUsername")
                    .setParameter("username", username)
                    .getSingleResult();

            List<?> games = entityManager
                    .createQuery("SELECT g FROM GameHistory g WHERE lower(g.email) = lower(:email) ORDER BY g.playedOn DESC")
                    .setParameter("email", user.getEmail())
                    .getResultList();

            Map<String, Object> profile = new LinkedHashMap<>();
            profile.put("username", user.getUsername());
            profile.put("email", user.getEmail());
            profile.put("nickname", user.getNickname() == null || user.getNickname().isBlank() ? user.getUsername() : user.getNickname());
            profile.put("bio", user.getBio() == null ? "" : user.getBio());
            profile.put("avatar", user.getAvatar() == null || user.getAvatar().isBlank() ? "preset:orbit" : user.getAvatar());
            profile.put("boardTheme", user.getBoardTheme() == null || user.getBoardTheme().isBlank() ? "classic" : user.getBoardTheme());
            profile.put("role", (user.getRole() == null ? UserRole.PLAYER : user.getRole()).name());
            profile.put("createdAt", user.getCreatedAt());
            profile.put("games", games);

            return Optional.of(profile);
        } catch (jakarta.persistence.NoResultException e) {
            return Optional.empty();
        }
    }
}
