package sk.tuke.gamestudio.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import sk.tuke.gamestudio.entity.AppUser;
import sk.tuke.gamestudio.entity.UserRole;
import sk.tuke.gamestudio.entity.Friendship;
import sk.tuke.gamestudio.entity.GameHistory;
import sk.tuke.gamestudio.entity.UserAchievement;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Transactional
public class UserProfileServiceJPA implements UserProfileService {
    private static final String DEFAULT_BOARD_THEME = "classic";
    private static final String DEFAULT_AVATAR = "preset:orbit";
    private static final int MAX_AVATAR_LENGTH = 200_000;

    private static final List<BadgeDefinition> BADGES = List.of(
            new BadgeDefinition("PROFILE_READY", "activity", "Profile ready", "ID", "Created a registered player profile."),
            new BadgeDefinition("FIRST_WIN", "victories", "First win", "W1", "Solved your first Slitherlink puzzle."),
            new BadgeDefinition("FIVE_WINS", "victories", "Five wins", "W5", "Solved five Slitherlink puzzles."),
            new BadgeDefinition("TEN_GAMES", "activity", "Persistent player", "10", "Completed ten games."),
            new BadgeDefinition("FAST_SOLVE", "time", "Fast solve", "2M", "Solved a puzzle in under two minutes."),
            new BadgeDefinition("HALF_HOUR", "time", "Half-hour focus", "30", "Spent at least 30 minutes in completed games.")
    );

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public Optional<Map<String, Object>> getProfile(String username, String viewerUsername) {
        Optional<AppUser> found = findUser(username);
        if (found.isEmpty()) {
            return Optional.empty();
        }

        AppUser user = normalizeUserDefaults(found.get());
        List<GameHistory> games = getGamesFor(user);
        Map<String, Object> stats = buildStats(games, countBoardsCreatedFor(user.getUsername()));
        List<UserAchievement> achievements = getAchievements(user.getUsername());
        syncAchievementsFor(user, games, stats, achievements);
        return Optional.of(buildProfileMap(user, viewerUsername, games, stats, achievements));
    }

    @Override
    public Map<String, Object> updateProfile(String username, Map<String, Object> updates) {
        AppUser user = normalizeUserDefaults(requireUser(username));
        if (updates == null) {
            throw new UserProfileException("Profile update body is required");
        }

        applyProfileUpdates(user, updates);

        return getProfile(user.getUsername(), user.getUsername())
                .orElseThrow(() -> new UserProfileException("Profile not found"));
    }

    @Override
    public Map<String, Object> updateUserRole(String actingUsername, String targetUsername, String role) {
        AppUser actingUser = normalizeUserDefaults(requireUser(actingUsername));
        if (actingUser.getRole() != UserRole.OWNER) {
            throw new UserProfileException("Owner access required");
        }

        AppUser targetUser = normalizeUserDefaults(requireUser(targetUsername));
        if (sameUsername(actingUser.getUsername(), targetUser.getUsername())) {
            throw new UserProfileException("Use the seeded owner account without changing its role");
        }
        if (targetUser.getRole() == UserRole.OWNER) {
            throw new UserProfileException("Owner role cannot be changed here");
        }

        targetUser.setRole(readManageableRole(role));
        return getProfile(targetUser.getUsername(), actingUser.getUsername())
                .orElseThrow(() -> new UserProfileException("Profile not found"));
    }

    @Override
    public List<Map<String, Object>> searchUsers(String query, String viewerUsername) {
        String normalized = normalizeSearchQuery(query);
        if (normalized.length() < 2) {
            return List.of();
        }

        List<AppUser> users = entityManager
                .createNamedQuery("AppUser.searchByNickname", AppUser.class)
                .setParameter("query", "%" + normalized + "%")
                .setMaxResults(12)
                .getResultList();

        return summaryMaps(users, viewerUsername);
    }

    @Override
    public Map<String, Object> getFriends(String username) {
        AppUser user = requireUser(username);
        return friendshipResponse(user.getUsername());
    }

    @Override
    public Map<String, Object> requestFriend(String username, String targetUsername) {
        AppUser user = requireUser(username);
        AppUser target = requireUser(targetUsername);
        if (sameUsername(user.getUsername(), target.getUsername())) {
            throw new UserProfileException("You cannot add yourself as a friend");
        }

        Optional<Friendship> existing = findFriendshipBetween(user.getUsername(), target.getUsername());
        if (existing.isEmpty()) {
            entityManager.persist(new Friendship(
                    user.getUsername(),
                    target.getUsername(),
                    Friendship.STATUS_PENDING,
                    new Date()
            ));
        } else {
            Friendship friendship = existing.get();
            if (Friendship.STATUS_PENDING.equals(friendship.getStatus())
                    && sameUsername(friendship.getRecipientUsername(), user.getUsername())) {
                friendship.setStatus(Friendship.STATUS_ACCEPTED);
                friendship.setRespondedAt(new Date());
            }
        }

        return friendshipResponse(user.getUsername(), target.getUsername());
    }

    @Override
    public Map<String, Object> acceptFriend(String username, String requesterUsername) {
        AppUser user = requireUser(username);
        AppUser requester = requireUser(requesterUsername);
        Friendship friendship = findFriendshipBetween(user.getUsername(), requester.getUsername())
                .orElseThrow(() -> new UserProfileException("Friend request not found"));

        if (!Friendship.STATUS_PENDING.equals(friendship.getStatus())
                || !sameUsername(friendship.getRecipientUsername(), user.getUsername())) {
            throw new UserProfileException("Friend request cannot be accepted");
        }

        friendship.setStatus(Friendship.STATUS_ACCEPTED);
        friendship.setRespondedAt(new Date());

        return friendshipResponse(user.getUsername(), requester.getUsername());
    }

    @Override
    public Map<String, Object> removeFriend(String username, String targetUsername) {
        AppUser user = requireUser(username);
        AppUser target = requireUser(targetUsername);
        Friendship friendship = findFriendshipBetween(user.getUsername(), target.getUsername())
                .orElseThrow(() -> new UserProfileException("Friendship not found"));

        entityManager.remove(friendship);

        return friendshipResponse(user.getUsername(), target.getUsername());
    }

    @Override
    public List<Map<String, Object>> getBoardThemes() {
        List<Map<String, Object>> themes = new ArrayList<>();
        themes.add(theme("classic", "Classic", "Original neon board",
                "#10101e", "#ffffff0f", "#a78bfa", "#a78bfa", "#ffffff18", "#4b4b6a", "#5a5a80", "#0c0c18"));
        themes.add(theme("forest", "Forest", "Deep green with warm lines",
                "#0d1b16", "#8be8b41f", "#6ee7b7", "#34d399", "#d1fae51f", "#40685a", "#9ae6b4", "#10251d"));
        themes.add(theme("ember", "Ember", "High contrast amber board",
                "#1b1110", "#fb923c24", "#fb923c", "#f59e0b", "#fed7aa24", "#77503a", "#fdba74", "#241513"));
        themes.add(theme("paper", "Paper", "Light paper puzzle sheet",
                "#f5f1e8", "#2b2b2b24", "#2563eb", "#3b82f6", "#1f293724", "#4b5563", "#111827", "#fffaf0"));
        return themes;
    }

    @Override
    public void syncAchievements(String username) {
        AppUser user = requireUser(username);
        List<GameHistory> games = getGamesFor(user);
        List<UserAchievement> achievements = getAchievements(user.getUsername());
        syncAchievementsFor(user, games, buildStats(games, countBoardsCreatedFor(user.getUsername())), achievements);
    }

    private Map<String, Object> buildProfileMap(AppUser user,
                                                String viewerUsername,
                                                List<GameHistory> games,
                                                Map<String, Object> stats,
                                                List<UserAchievement> achievements) {
        Map<String, Object> profile = new LinkedHashMap<>();
        boolean owner = sameUsername(user.getUsername(), viewerUsername);
        UserRole viewerRole = viewerUsername == null || viewerUsername.isBlank()
                ? UserRole.PLAYER
                : findUser(viewerUsername).map(this::normalizeUserDefaults).map(AppUser::getRole).orElse(UserRole.PLAYER);
        profile.put("username", user.getUsername());
        profile.put("nickname", safeDisplayName(user));
        profile.put("bio", valueOrEmpty(user.getBio()));
        profile.put("avatar", valueOrDefault(user.getAvatar(), DEFAULT_AVATAR));
        profile.put("boardTheme", valueOrDefault(user.getBoardTheme(), DEFAULT_BOARD_THEME));
        profile.put("role", user.getRole() == null ? UserRole.PLAYER.name() : user.getRole().name());
        profile.put("viewerRole", viewerRole.name());
        profile.put("canManageRole", viewerRole == UserRole.OWNER && !owner && user.getRole() != UserRole.OWNER);
        profile.put("createdAt", user.getCreatedAt());
        profile.put("isOwner", owner);
        addOwnerFields(profile, user, owner);
        profile.put("games", gameMaps(games));
        profile.put("stats", stats);
        profile.put("achievements", achievementMaps(achievements));
        profile.put("friendshipStatus", friendshipStatus(viewerUsername, user.getUsername()));
        return profile;
    }

    private void addOwnerFields(Map<String, Object> profile, AppUser user, boolean owner) {
        if (owner) {
            profile.put("email", user.getEmail());
        }
    }

    private void applyProfileUpdates(AppUser user, Map<String, Object> updates) {
        if (updates.containsKey("nickname")) {
            user.setNickname(sanitizeNickname(valueToString(updates.get("nickname")), user.getUsername()));
        }
        if (updates.containsKey("bio")) {
            user.setBio(sanitizeBio(valueToString(updates.get("bio"))));
        }
        if (updates.containsKey("avatar")) {
            user.setAvatar(sanitizeAvatar(valueToString(updates.get("avatar"))));
        }
        if (updates.containsKey("boardTheme")) {
            user.setBoardTheme(sanitizeBoardTheme(valueToString(updates.get("boardTheme"))));
        }
    }

    private String normalizeSearchQuery(String query) {
        return query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
    }

    private List<Map<String, Object>> summaryMaps(List<AppUser> users, String viewerUsername) {
        Map<String, String> statuses = friendshipStatuses(viewerUsername, usernamesOf(users));
        List<Map<String, Object>> result = new ArrayList<>();
        for (AppUser user : users) {
            normalizeUserDefaults(user);
            result.add(summaryMap(user, statuses.getOrDefault(normalizedUsername(user.getUsername()), "NONE")));
        }
        return result;
    }

    private Map<String, Object> friendshipResponse(String username) {
        List<Friendship> friends = getAcceptedFriendships(username);
        List<Friendship> incomingRequests = getIncomingFriendships(username);
        List<Friendship> outgoingRequests = getOutgoingFriendships(username);
        Map<String, AppUser> usersByUsername = usersByUsername(otherUsernames(username, friends, incomingRequests, outgoingRequests));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("friends", friendshipMaps(username, friends, usersByUsername));
        body.put("incomingRequests", friendshipMaps(username, incomingRequests, usersByUsername));
        body.put("outgoingRequests", friendshipMaps(username, outgoingRequests, usersByUsername));
        return body;
    }

    private Map<String, Object> friendshipResponse(String username, String targetUsername) {
        Map<String, Object> body = friendshipResponse(username);
        body.put("friendshipStatus", friendshipStatus(username, targetUsername));
        return body;
    }

    private void syncAchievementsFor(AppUser user,
                                     List<GameHistory> games,
                                     Map<String, Object> stats,
                                     List<UserAchievement> achievements) {
        int wins = ((Number) stats.get("wins")).intValue();
        long totalDuration = ((Number) stats.get("totalDuration")).longValue();
        boolean hasFastSolve = hasFastSolve(games);
        Set<String> existingCodes = achievementCodes(achievements);

        awardIf(user.getUsername(), achievements, existingCodes, badge("PROFILE_READY"), true);
        awardIf(user.getUsername(), achievements, existingCodes, badge("FIRST_WIN"), wins >= 1);
        awardIf(user.getUsername(), achievements, existingCodes, badge("FIVE_WINS"), wins >= 5);
        awardIf(user.getUsername(), achievements, existingCodes, badge("TEN_GAMES"), games.size() >= 10);
        awardIf(user.getUsername(), achievements, existingCodes, badge("FAST_SOLVE"), hasFastSolve);
        awardIf(user.getUsername(), achievements, existingCodes, badge("HALF_HOUR"), totalDuration >= 30L * 60L * 1000L);
    }

    private boolean hasFastSolve(List<GameHistory> games) {
        return games.stream().anyMatch(game -> game.getDuration() > 0 && game.getDuration() <= 120_000);
    }

    private void awardIf(String username,
                         List<UserAchievement> achievements,
                         Set<String> existingCodes,
                         BadgeDefinition badge,
                         boolean condition) {
        if (!condition || badge == null || existingCodes.contains(badge.code)) {
            return;
        }

        UserAchievement achievement = new UserAchievement(
                username,
                badge.code,
                badge.type,
                badge.name,
                badge.icon,
                badge.description,
                new Date()
        );
        entityManager.persist(achievement);
        achievements.add(0, achievement);
        existingCodes.add(badge.code);
    }

    private BadgeDefinition badge(String code) {
        for (BadgeDefinition badge : BADGES) {
            if (badge.code.equals(code)) {
                return badge;
            }
        }
        return null;
    }

    private List<UserAchievement> getAchievements(String username) {
        return entityManager
                .createNamedQuery("UserAchievement.getByUsername", UserAchievement.class)
                .setParameter("username", username)
                .getResultList();
    }

    private List<Map<String, Object>> achievementMaps(List<UserAchievement> achievements) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (UserAchievement achievement : achievements) {
            result.add(achievementMap(achievement));
        }
        return result;
    }

    private Map<String, Object> achievementMap(UserAchievement achievement) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("code", achievement.getBadgeCode());
        item.put("type", achievement.getBadgeType());
        item.put("name", achievement.getName());
        item.put("icon", achievement.getIcon());
        item.put("description", achievement.getDescription());
        item.put("achievedAt", achievement.getAchievedAt());
        return item;
    }

    private List<GameHistory> getGamesFor(AppUser user) {
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            return List.of();
        }

        return entityManager
                .createNamedQuery("GameHistory.getByEmail", GameHistory.class)
                .setParameter("email", user.getEmail())
                .getResultList();
    }

    private int countBoardsCreatedFor(String username) {
        if (username == null || username.isBlank()) {
            return 0;
        }

        Long count = entityManager
                .createQuery("SELECT COUNT(b) FROM BoardTemplate b WHERE lower(b.authorUsername) = lower(:username)", Long.class)
                .setParameter("username", username)
                .getSingleResult();
        return count == null ? 0 : count.intValue();
    }

    private Map<String, Object> buildStats(List<GameHistory> games, int boardsCreated) {
        int gamesPlayed = games.size();
        int wins = gamesPlayed;
        int bestScore = 0;
        int totalMoves = 0;
        long totalDuration = 0L;
        long fastestDuration = 0L;

        for (GameHistory game : games) {
            bestScore = Math.max(bestScore, game.getPoints());
            totalMoves += game.getMoveCount();
            totalDuration += game.getDuration();
            if (game.getDuration() > 0 && (fastestDuration == 0L || game.getDuration() < fastestDuration)) {
                fastestDuration = game.getDuration();
            }
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("gamesPlayed", gamesPlayed);
        stats.put("boardsCreated", boardsCreated);
        stats.put("wins", wins);
        stats.put("bestScore", bestScore);
        stats.put("totalMoves", totalMoves);
        stats.put("totalDuration", totalDuration);
        stats.put("fastestDuration", fastestDuration);
        return stats;
    }

    private List<Map<String, Object>> gameMaps(List<GameHistory> games) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (GameHistory game : games) {
            result.add(gameMap(game));
        }
        return result;
    }

    private Map<String, Object> gameMap(GameHistory game) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("gameName", game.getGameName());
        item.put("points", game.getPoints());
        item.put("playedOn", game.getPlayedOn());
        item.put("duration", game.getDuration());
        item.put("moveCount", game.getMoveCount());
        return item;
    }

    private Map<String, Object> theme(String id, String name, String description, String boardBg, String border,
                                      String line, String hint, String blocked, String dot, String value, String cell) {
        Map<String, Object> theme = new LinkedHashMap<>();
        Map<String, String> colors = new LinkedHashMap<>();
        colors.put("boardBg", boardBg);
        colors.put("border", border);
        colors.put("line", line);
        colors.put("hint", hint);
        colors.put("blocked", blocked);
        colors.put("dot", dot);
        colors.put("value", value);
        colors.put("cell", cell);

        theme.put("id", id);
        theme.put("name", name);
        theme.put("description", description);
        theme.put("colors", colors);
        return theme;
    }

    private String sanitizeNickname(String value, String fallback) {
        String nickname = value == null ? "" : value.trim();
        if (nickname.isBlank()) {
            return fallback;
        }
        if (nickname.length() > 32) {
            throw new UserProfileException("Nickname must be 32 characters or less");
        }
        return nickname;
    }

    private String sanitizeBio(String value) {
        String bio = value == null ? "" : value.trim();
        if (bio.length() > 500) {
            throw new UserProfileException("Bio must be 500 characters or less");
        }
        return bio;
    }

    private String sanitizeAvatar(String value) {
        String avatar = value == null || value.isBlank() ? DEFAULT_AVATAR : value.trim();
        if (avatar.length() > MAX_AVATAR_LENGTH) {
            throw new UserProfileException("Avatar image is too large");
        }
        if (avatar.startsWith("preset:") || avatar.startsWith("data:image/")) {
            return avatar;
        }
        throw new UserProfileException("Avatar must be a preset or an uploaded image");
    }

    private String sanitizeBoardTheme(String value) {
        String themeId = value == null || value.isBlank() ? DEFAULT_BOARD_THEME : value.trim();
        if (isKnownBoardTheme(themeId)) {
            return themeId;
        }
        throw new UserProfileException("Unknown board theme");
    }

    private boolean isKnownBoardTheme(String themeId) {
        for (Map<String, Object> theme : getBoardThemes()) {
            if (themeId.equals(theme.get("id"))) {
                return true;
            }
        }
        return false;
    }

    private String valueToString(Object value) {
        return value == null ? null : String.valueOf(value);
    }

    private AppUser requireUser(String username) {
        return findUser(username).orElseThrow(() -> new UserProfileException("User not found"));
    }

    private Optional<AppUser> findUser(String username) {
        if (username == null || username.isBlank()) {
            return Optional.empty();
        }

        try {
            return Optional.of((AppUser) entityManager
                    .createNamedQuery("AppUser.getByUsername")
                    .setParameter("username", username)
                    .getSingleResult());
        } catch (NoResultException e) {
            return Optional.empty();
        }
    }

    private AppUser normalizeUserDefaults(AppUser user) {
        if (user.getNickname() == null || user.getNickname().isBlank()) {
            user.setNickname(user.getUsername());
        }
        if (user.getAvatar() == null || user.getAvatar().isBlank()) {
            user.setAvatar(DEFAULT_AVATAR);
        }
        if (user.getBoardTheme() == null || user.getBoardTheme().isBlank()) {
            user.setBoardTheme(DEFAULT_BOARD_THEME);
        }
        if (user.getRole() == null) {
            user.setRole(UserRole.PLAYER);
        }
        return user;
    }

    private UserRole readManageableRole(String value) {
        if (value == null || value.isBlank()) {
            throw new UserProfileException("Role is required");
        }

        String normalized = value.trim().toUpperCase(Locale.ROOT);
        if ("PLAYER".equals(normalized)) {
            return UserRole.PLAYER;
        }
        if ("MODERATOR".equals(normalized)) {
            return UserRole.MODERATOR;
        }
        throw new UserProfileException("Role can only be PLAYER or MODERATOR");
    }

    private List<Friendship> getAcceptedFriendships(String username) {
        return entityManager
                .createNamedQuery("Friendship.getAcceptedForUser", Friendship.class)
                .setParameter("username", username)
                .getResultList();
    }

    private List<Friendship> getIncomingFriendships(String username) {
        return entityManager
                .createNamedQuery("Friendship.getIncomingPendingForUser", Friendship.class)
                .setParameter("username", username)
                .getResultList();
    }

    private List<Friendship> getOutgoingFriendships(String username) {
        return entityManager
                .createNamedQuery("Friendship.getOutgoingPendingForUser", Friendship.class)
                .setParameter("username", username)
                .getResultList();
    }

    private Optional<Friendship> findFriendshipBetween(String first, String second) {
        List<Friendship> friendships = entityManager
                .createNamedQuery("Friendship.findBetween", Friendship.class)
                .setParameter("first", first)
                .setParameter("second", second)
                .setMaxResults(1)
                .getResultList();
        return friendships.isEmpty() ? Optional.empty() : Optional.of(friendships.get(0));
    }

    private List<Map<String, Object>> friendshipMaps(String username,
                                                     List<Friendship> friendships,
                                                     Map<String, AppUser> usersByUsername) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Friendship friendship : friendships) {
            String otherUsername = sameUsername(username, friendship.getRequesterUsername())
                    ? friendship.getRecipientUsername()
                    : friendship.getRequesterUsername();
            AppUser otherUser = usersByUsername.get(normalizedUsername(otherUsername));
            Map<String, Object> item = otherUser == null
                    ? fallbackSummary(otherUsername, friendshipStatus(username, friendship))
                    : summaryMap(normalizeUserDefaults(otherUser), friendshipStatus(username, friendship));
            item.put("status", friendship.getStatus());
            item.put("requestedAt", friendship.getCreatedAt());
            result.add(item);
        }
        return result;
    }

    private Map<String, Object> fallbackSummary(String username, String friendshipStatus) {
        Map<String, Object> fallback = new LinkedHashMap<>();
        fallback.put("username", username);
        fallback.put("nickname", username);
        fallback.put("avatar", DEFAULT_AVATAR);
        fallback.put("role", UserRole.PLAYER.name());
        fallback.put("friendshipStatus", friendshipStatus);
        return fallback;
    }

    private Map<String, Object> summaryMap(AppUser user, String friendshipStatus) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("username", user.getUsername());
        item.put("nickname", safeDisplayName(user));
        item.put("bio", valueOrEmpty(user.getBio()));
        item.put("avatar", valueOrDefault(user.getAvatar(), DEFAULT_AVATAR));
        item.put("role", user.getRole() == null ? UserRole.PLAYER.name() : user.getRole().name());
        item.put("friendshipStatus", friendshipStatus);
        return item;
    }

    private Set<String> achievementCodes(List<UserAchievement> achievements) {
        Set<String> codes = new HashSet<>();
        for (UserAchievement achievement : achievements) {
            codes.add(achievement.getBadgeCode());
        }
        return codes;
    }

    private Set<String> usernamesOf(List<AppUser> users) {
        Set<String> usernames = new LinkedHashSet<>();
        for (AppUser user : users) {
            usernames.add(user.getUsername());
        }
        return usernames;
    }

    private Set<String> otherUsernames(String username, List<Friendship>... friendshipGroups) {
        Set<String> usernames = new LinkedHashSet<>();
        for (List<Friendship> friendships : friendshipGroups) {
            for (Friendship friendship : friendships) {
                usernames.add(sameUsername(username, friendship.getRequesterUsername())
                        ? friendship.getRecipientUsername()
                        : friendship.getRequesterUsername());
            }
        }
        return usernames;
    }

    private Map<String, AppUser> usersByUsername(Collection<String> usernames) {
        if (usernames == null || usernames.isEmpty()) {
            return Map.of();
        }

        List<AppUser> users = entityManager
                .createNamedQuery("AppUser.getByUsernames", AppUser.class)
                .setParameter("usernames", usernames.stream().map(this::normalizedUsername).toList())
                .getResultList();

        Map<String, AppUser> result = new HashMap<>();
        for (AppUser user : users) {
            result.put(normalizedUsername(user.getUsername()), user);
        }
        return result;
    }

    private Map<String, String> friendshipStatuses(String viewerUsername, Collection<String> targetUsernames) {
        Map<String, String> statuses = new LinkedHashMap<>();
        if (targetUsernames == null || targetUsernames.isEmpty()) {
            return statuses;
        }

        String normalizedViewer = normalizedUsername(viewerUsername);
        Set<String> normalizedTargets = new LinkedHashSet<>();
        for (String targetUsername : targetUsernames) {
            if (targetUsername == null || targetUsername.isBlank()) {
                continue;
            }

            String normalizedTarget = normalizedUsername(targetUsername);
            normalizedTargets.add(normalizedTarget);
            statuses.put(normalizedTarget, normalizedViewer != null && normalizedViewer.equals(normalizedTarget) ? "SELF" : "NONE");
        }

        if (normalizedViewer == null || normalizedTargets.isEmpty()) {
            return statuses;
        }

        Set<String> comparableTargets = new LinkedHashSet<>(normalizedTargets);
        comparableTargets.remove(normalizedViewer);
        if (comparableTargets.isEmpty()) {
            return statuses;
        }

        List<Friendship> friendships = entityManager
                .createNamedQuery("Friendship.findForViewerAndTargets", Friendship.class)
                .setParameter("viewerUsername", normalizedViewer)
                .setParameter("targetUsernames", comparableTargets)
                .getResultList();

        for (Friendship friendship : friendships) {
            String otherUsername = normalizedViewer.equals(normalizedUsername(friendship.getRequesterUsername()))
                    ? friendship.getRecipientUsername()
                    : friendship.getRequesterUsername();
            statuses.put(normalizedUsername(otherUsername), friendshipStatus(viewerUsername, friendship));
        }
        return statuses;
    }

    private String friendshipStatus(String viewerUsername, String targetUsername) {
        if (viewerUsername == null || viewerUsername.isBlank() || targetUsername == null || targetUsername.isBlank()) {
            return "NONE";
        }
        if (sameUsername(viewerUsername, targetUsername)) {
            return "SELF";
        }

        Optional<Friendship> friendship = findFriendshipBetween(viewerUsername, targetUsername);
        if (friendship.isEmpty()) {
            return "NONE";
        }

        Friendship value = friendship.get();
        if (Friendship.STATUS_ACCEPTED.equals(value.getStatus())) {
            return "ACCEPTED";
        }
        if (sameUsername(value.getRequesterUsername(), viewerUsername)) {
            return "PENDING_OUTGOING";
        }
        return "PENDING_INCOMING";
    }

    private String friendshipStatus(String viewerUsername, Friendship friendship) {
        if (friendship == null) {
            return "NONE";
        }
        if (Friendship.STATUS_ACCEPTED.equals(friendship.getStatus())) {
            return "ACCEPTED";
        }
        return sameUsername(friendship.getRequesterUsername(), viewerUsername)
                ? "PENDING_OUTGOING"
                : "PENDING_INCOMING";
    }

    private String safeDisplayName(AppUser user) {
        return valueOrDefault(user.getNickname(), user.getUsername());
    }

    private String valueOrEmpty(String value) {
        return value == null ? "" : value;
    }

    private String valueOrDefault(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }

    private boolean sameUsername(String first, String second) {
        return first != null && second != null && first.equalsIgnoreCase(second);
    }

    private String normalizedUsername(String username) {
        return username == null ? null : username.toLowerCase(Locale.ROOT);
    }

    private static class BadgeDefinition {
        private final String code;
        private final String type;
        private final String name;
        private final String icon;
        private final String description;

        private BadgeDefinition(String code, String type, String name, String icon, String description) {
            this.code = code;
            this.type = type;
            this.name = name;
            this.icon = icon;
            this.description = description;
        }
    }
}
