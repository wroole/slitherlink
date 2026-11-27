package sk.tuke.gamestudio.game.slitherlink;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import sk.tuke.gamestudio.entity.AppUser;
import sk.tuke.gamestudio.entity.Comment;
import sk.tuke.gamestudio.entity.GameHistory;
import sk.tuke.gamestudio.entity.Rating;
import sk.tuke.gamestudio.entity.Score;
import sk.tuke.gamestudio.service.AuthService;
import sk.tuke.gamestudio.service.BoardTemplateService;
import sk.tuke.gamestudio.service.CommentService;
import sk.tuke.gamestudio.service.GameHistoryService;
import sk.tuke.gamestudio.service.RatingService;
import sk.tuke.gamestudio.service.ScoreService;
import sk.tuke.gamestudio.service.UserProfileService;

import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(classes = sk.tuke.gamestudio.server.GameStudioServer.class)
public class DatabaseTest {
    @Autowired
    private ScoreService scoreService;
    @Autowired
    private CommentService commentService;
    @Autowired
    private RatingService ratingService;
    @Autowired
    private AuthService authService;
    @Autowired
    private BoardTemplateService boardTemplateService;
    @Autowired
    private GameHistoryService gameHistoryService;
    @Autowired
    private UserProfileService userProfileService;

    @BeforeEach
    void setup() {
        scoreService.reset();
        commentService.reset();
        ratingService.reset();
        boardTemplateService.reset();
        gameHistoryService.reset();
        authService.reset();
    }

    @Test
    public void testAddScore() {
        scoreService.addScore(new Score("slitherlink", "player1", 100, new Date()));
        List<Score> scores = scoreService.getTopScores("slitherlink");
        assertEquals(1, scores.size());
        assertEquals("player1", scores.get(0).getPlayer());
    }

    @Test
    public void testAddComment() {
        commentService.addComment(new Comment("slitherlink", "player1", "Great game!", new Date()));
        List<Comment> comments = commentService.getComments("slitherlink");
        assertEquals(1, comments.size());
    }

    @Test
    public void testCommentReset() {
        commentService.addComment(new Comment("slitherlink", "player1", "Test", new Date()));
        commentService.reset();
        List<Comment> comments = commentService.getComments("slitherlink");
        assertEquals(0, comments.size());
    }

    @Test
    public void testTopScoresOrder() {
        scoreService.addScore(new Score("slitherlink", "p1", 50, new Date()));
        scoreService.addScore(new Score("slitherlink", "p2", 200, new Date()));
        scoreService.addScore(new Score("slitherlink", "p3", 150, new Date()));
        List<Score> scores = scoreService.getTopScores("slitherlink");
        assertEquals("p2", scores.get(0).getPlayer());
    }

    @Test
    public void testAddRating() {
        ratingService.setRating(new Rating("slitherlink", "player1", 5, new Date()));
        assertEquals(5, ratingService.getRating("slitherlink", "player1"));
    }

    @Test
    public void testAverageRating() {
        ratingService.setRating(new Rating("slitherlink", "p1", 4, new Date()));
        ratingService.setRating(new Rating("slitherlink", "p2", 2, new Date()));
        assertEquals(3.0, ratingService.getAverageRating("slitherlink"));
    }

    @Test
    public void testRatingUpdateReplacesPreviousPlayerVote() {
        ratingService.setRating(new Rating("slitherlink", "p1", 5, new Date(1_000L)));
        ratingService.setRating(new Rating("slitherlink", "p1", 1, new Date(2_000L)));
        ratingService.setRating(new Rating("slitherlink", "p2", 5, new Date(3_000L)));

        assertEquals(1, ratingService.getRating("slitherlink", "p1"));
        assertEquals(3.0, ratingService.getAverageRating("slitherlink"));
    }

    @Test
    public void testRatingReset() {
        ratingService.setRating(new Rating("slitherlink", "p1", 5, new Date()));
        ratingService.reset();
        assertEquals(0, ratingService.getRating("slitherlink", "p1"));
    }

    @Test
    public void testRegisterAndLoginUser() {
        authService.register(user("player1", "player1@example.com"));

        assertTrue(authService.isUsernameTaken("player1"));

        Optional<AppUser> logged = authService.login("player1", "Password1");
        assertTrue(logged.isPresent());
        assertEquals("player1", logged.get().getUsername());
        assertNotNull(logged.get().getCreatedAt());
    }

    @Test
    public void testAuthProfileDefaults() {
        authService.register(user("player1", "player1@example.com"));

        Optional<Map<String, Object>> profile = authService.getProfile("player1");

        assertTrue(profile.isPresent());
        assertEquals("player1", profile.get().get("username"));
        assertEquals("player1@example.com", profile.get().get("email"));
        assertEquals("player1", profile.get().get("nickname"));
        assertEquals("classic", profile.get().get("boardTheme"));
        assertEquals("preset:orbit", profile.get().get("avatar"));
        assertTrue(((List<?>) profile.get().get("games")).isEmpty());
    }

    @Test
    public void testCreateBoardTemplate() {
        authService.register(user("player1", "player1@example.com"));

        Map<String, Object> board = boardTemplateService.createBoard("player1", boardPayload(
                "Starter Loop",
                "First custom board",
                "PRIVATE",
                "DRAFT",
                List.of(
                        List.of(-1, 2, -1),
                        List.of(1, -1, 2),
                        List.of(-1, 3, -1)
                )
        ));

        assertNotNull(board.get("publicId"));
        assertEquals("Starter Loop", board.get("title"));
        assertEquals(1, boardTemplateService.getBoardsForAuthor("player1", "player1").size());

        Map<?, ?> stats = (Map<?, ?>) userProfileService.getProfile("player1", "player1")
                .orElseThrow()
                .get("stats");
        assertEquals(1, stats.get("boardsCreated"));
    }

    @Test
    public void testSharedBoardsFollowFriendship() {
        authService.register(user("alice", "alice@example.com"));
        authService.register(user("bob", "bob@example.com"));

        Map<String, Object> created = boardTemplateService.createBoard("alice", boardPayload(
                "Friend Board",
                "",
                "FRIENDS",
                "SOLVING",
                List.of(
                        List.of(-1, -1, 2),
                        List.of(2, -1, -1),
                        List.of(-1, 1, -1)
                )
        ));

        String publicId = String.valueOf(created.get("publicId"));
        boardTemplateService.markBoardSolvedByAuthor("alice", publicId);
        boardTemplateService.updateBoard("alice", publicId, boardPayload(
                "Friend Board",
                "",
                "FRIENDS",
                "SOLVING",
                List.of(
                        List.of(-1, -1, 2),
                        List.of(2, -1, -1),
                        List.of(-1, 1, -1)
                )
        ));

        assertEquals(0, boardTemplateService.getSharedBoards("bob").size());

        userProfileService.requestFriend("alice", "bob");
        userProfileService.acceptFriend("bob", "alice");

        assertEquals(1, boardTemplateService.getSharedBoards("bob").size());
    }


    @Test
    public void testAddGameHistory() {
        gameHistoryService.addGameHistory(game(
                "player1",
                "player1@example.com",
                120,
                new Date(2_000L),
                90_000L,
                18
        ));

        List<GameHistory> games = gameHistoryService.getGameHistoryByEmail("player1@example.com");

        assertEquals(1, games.size());
        assertEquals("player1", games.get(0).getUsername());
        assertEquals(120, games.get(0).getPoints());
    }

    @Test
    public void testGameHistoryOrderByPlayedOn() {
        gameHistoryService.addGameHistory(game(
                "player1",
                "player1@example.com",
                50,
                new Date(1_000L),
                120_000L,
                20
        ));
        gameHistoryService.addGameHistory(game(
                "player1",
                "player1@example.com",
                150,
                new Date(5_000L),
                80_000L,
                14
        ));

        List<GameHistory> games = gameHistoryService.getGameHistoryByEmail("player1@example.com");

        assertEquals(2, games.size());
        assertEquals(150, games.get(0).getPoints());
        assertEquals(50, games.get(1).getPoints());
    }

    @Test
    public void testUpdateUserProfile() {
        authService.register(user("player1", "player1@example.com"));

        Map<String, Object> updates = new LinkedHashMap<>();
        updates.put("nickname", "Solver");
        updates.put("bio", "Enjoys Slitherlink.");
        updates.put("boardTheme", "forest");
        updates.put("avatar", "preset:orbit");

        Map<String, Object> profile = userProfileService.updateProfile("player1", updates);

        assertEquals("Solver", profile.get("nickname"));
        assertEquals("Enjoys Slitherlink.", profile.get("bio"));
        assertEquals("forest", profile.get("boardTheme"));
        assertEquals("preset:orbit", profile.get("avatar"));
        assertEquals(true, profile.get("isOwner"));
    }

    @Test
    public void testSearchUsersByNickname() {
        authService.register(user("player1", "player1@example.com"));
        authService.register(user("player2", "player2@example.com"));
        userProfileService.updateProfile("player1", Map.of("nickname", "MazeMaster"));

        List<Map<String, Object>> users = userProfileService.searchUsers("maze", null);

        assertEquals(1, users.size());
        assertEquals("player1", users.get(0).get("username"));
        assertEquals("MazeMaster", users.get(0).get("nickname"));
    }

    @Test
    public void testSearchUsersIncludesFriendshipStatus() {
        authService.register(user("alice", "alice@example.com"));
        authService.register(user("bob", "bob@example.com"));
        userProfileService.requestFriend("alice", "bob");

        List<Map<String, Object>> users = userProfileService.searchUsers("bob", "alice");

        assertEquals(1, users.size());
        assertEquals("PENDING_OUTGOING", users.get(0).get("friendshipStatus"));
    }

    @Test
    public void testFriendRequestAndAccept() {
        authService.register(user("alice", "alice@example.com"));
        authService.register(user("bob", "bob@example.com"));

        Map<String, Object> requestResult = userProfileService.requestFriend("alice", "bob");
        Map<String, Object> bobFriends = userProfileService.getFriends("bob");
        Map<String, Object> acceptResult = userProfileService.acceptFriend("bob", "alice");
        Map<String, Object> aliceFriends = userProfileService.getFriends("alice");

        assertEquals("PENDING_OUTGOING", requestResult.get("friendshipStatus"));
        assertEquals(1, listOfMaps(bobFriends.get("incomingRequests")).size());
        assertEquals("ACCEPTED", acceptResult.get("friendshipStatus"));
        assertEquals(1, listOfMaps(aliceFriends.get("friends")).size());
        assertEquals(1, listOfMaps(userProfileService.getFriends("bob").get("friends")).size());
    }

    @Test
    public void testRemoveFriend() {
        authService.register(user("alice", "alice@example.com"));
        authService.register(user("bob", "bob@example.com"));

        userProfileService.requestFriend("alice", "bob");
        userProfileService.acceptFriend("bob", "alice");

        Map<String, Object> removed = userProfileService.removeFriend("alice", "bob");

        assertEquals("NONE", removed.get("friendshipStatus"));
        assertEquals(0, listOfMaps(removed.get("friends")).size());
        assertEquals(0, listOfMaps(userProfileService.getFriends("bob").get("friends")).size());
    }

    @Test
    public void testProfileStatsAndAchievements() {
        authService.register(user("player1", "player1@example.com"));
        gameHistoryService.addGameHistory(game(
                "player1",
                "player1@example.com",
                150,
                new Date(10_000L),
                110_000L,
                22
        ));
        gameHistoryService.addGameHistory(game(
                "player1",
                "player1@example.com",
                220,
                new Date(20_000L),
                1_900_000L,
                30
        ));

        userProfileService.syncAchievements("player1");
        Map<String, Object> profile = userProfileService.getProfile("player1", "player1").orElseThrow();
        Map<?, ?> stats = (Map<?, ?>) profile.get("stats");
        List<Map<String, Object>> achievements = listOfMaps(profile.get("achievements"));

        assertEquals(2, stats.get("gamesPlayed"));
        assertEquals(0, stats.get("boardsCreated"));
        assertEquals(2, stats.get("wins"));
        assertEquals(220, stats.get("bestScore"));
        assertEquals(52, stats.get("totalMoves"));
        assertEquals(2_010_000L, stats.get("totalDuration"));
        assertEquals(110_000L, stats.get("fastestDuration"));
        assertTrue(hasAchievement(achievements, "PROFILE_READY"));
        assertTrue(hasAchievement(achievements, "FIRST_WIN"));
        assertTrue(hasAchievement(achievements, "FAST_SOLVE"));
        assertTrue(hasAchievement(achievements, "HALF_HOUR"));
        assertFalse(hasAchievement(achievements, "TEN_GAMES"));
    }

    private AppUser user(String username, String email) {
        AppUser user = new AppUser();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword("Password1");
        user.setConfirmPassword("Password1");
        return user;
    }

    private GameHistory game(String username, String email, int points, Date playedOn, long duration, int moveCount) {
        return new GameHistory(username, email, "slitherlink", points, playedOn, duration, moveCount);
    }

    private Map<String, Object> boardPayload(String title,
                                             String description,
                                             String visibility,
                                             String status,
                                             List<List<Integer>> cells) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("title", title);
        payload.put("description", description);
        payload.put("visibility", visibility);
        payload.put("status", status);
        payload.put("cells", cells);
        return payload;

    }
    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> listOfMaps(Object value) {
        return (List<Map<String, Object>>) value;
    }

    private boolean hasAchievement(List<Map<String, Object>> achievements, String code) {
        return achievements.stream().anyMatch(item -> code.equals(item.get("code")));
    }
}
