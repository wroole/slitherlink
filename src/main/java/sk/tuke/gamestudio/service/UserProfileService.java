package sk.tuke.gamestudio.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface UserProfileService {
    Optional<Map<String, Object>> getProfile(String username, String viewerUsername) throws UserProfileException;
    Map<String, Object> updateProfile(String username, Map<String, Object> updates) throws UserProfileException;
    Map<String, Object> updateUserRole(String actingUsername, String targetUsername, String role) throws UserProfileException;
    List<Map<String, Object>> searchUsers(String query, String viewerUsername) throws UserProfileException;
    Map<String, Object> getFriends(String username) throws UserProfileException;
    Map<String, Object> requestFriend(String username, String targetUsername) throws UserProfileException;
    Map<String, Object> acceptFriend(String username, String requesterUsername) throws UserProfileException;
    Map<String, Object> removeFriend(String username, String targetUsername) throws UserProfileException;
    List<Map<String, Object>> getBoardThemes();
    void syncAchievements(String username) throws UserProfileException;
}
