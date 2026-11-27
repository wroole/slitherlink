package sk.tuke.gamestudio.server.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.context.WebApplicationContext;
import sk.tuke.gamestudio.entity.Comment;
import sk.tuke.gamestudio.entity.Rating;
import sk.tuke.gamestudio.entity.Score;
import sk.tuke.gamestudio.entity.GameHistory;
import sk.tuke.gamestudio.game.slitherlink.Board;
import sk.tuke.gamestudio.game.slitherlink.Game;
import sk.tuke.gamestudio.game.slitherlink.GameState;
import sk.tuke.gamestudio.service.CommentService;
import sk.tuke.gamestudio.service.RatingService;
import sk.tuke.gamestudio.service.ScoreService;
import sk.tuke.gamestudio.service.GameHistoryService;
import sk.tuke.gamestudio.service.AuthService;
import sk.tuke.gamestudio.service.BoardTemplateService;
import sk.tuke.gamestudio.service.UserProfileService;
import sk.tuke.gamestudio.server.webservice.AuthServiceRest;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@Controller
@Scope(WebApplicationContext.SCOPE_SESSION)
@RequestMapping("/slitherlink")
public class SlitherlinkController {

    private static final String GAME_NAME = "slitherlink";
    private static final SimpleDateFormat DATE_FMT = new SimpleDateFormat("dd.MM HH:mm");
    private static final int EASY_SIZE = 5;
    private static final int MEDIUM_SIZE = 7;
    private static final int HARD_SIZE = 10;
    private static final String BOARD_RATING_PREFIX = "board:";

    @Autowired private ScoreService scoreService;
    @Autowired private CommentService commentService;
    @Autowired private RatingService ratingService;
    @Autowired private GameHistoryService gameHistoryService;
    @Autowired private AuthService authService;
    @Autowired private BoardTemplateService boardTemplateService;
    @Autowired private UserProfileService userProfileService;
    @Autowired private HttpSession session;

    private Game game = new Game(EASY_SIZE, EASY_SIZE);
    private long startTime = System.currentTimeMillis();
    private int moves = 0;
    private boolean scoreSaved = false;
    private String lastPlayerEmail = null;
    private String lastPlayer = "Anonymous";
    private String currentBoardPublicId = null;
    private String currentBoardTitle = "Quick Game";
    private String currentBoardAuthor = null;
    private String currentBoardStatus = null;
    private boolean currentBoardCustom = false;

    @GetMapping(produces = "application/json")
    @ResponseBody
    public Map<String, Object> slitherlink(
            @RequestParam(required = false) Integer row,
            @RequestParam(required = false) Integer col,
            @RequestParam(required = false) Boolean horizontal,
            @RequestParam(required = false) Boolean newGame,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String boardId,
            @RequestParam(required = false) String player,
            @RequestParam(required = false) String comment,
            @RequestParam(required = false) Integer rating
    ) {
        updatePlayer(player);
        startNewGameIfRequested(newGame, difficulty, boardId);

        Board board = game.getBoard();
        int rows = board.getRows();
        int cols = board.getCols();

        applyMoveIfValid(row, col, horizontal, rows, cols);
        ScoreSaveResult scoreSaveResult = saveScoreIfSolved();
        saveCommentIfPresent(comment);
        saveRatingIfPresent(rating);

        List<Map<String, Object>> formattedComments = formatComments();
        List<Map<String, Object>> formattedScores = formatScores();
        double avgRating = ratingService.getAverageRating(GAME_NAME);
        double boardAvgRating = resolveCurrentBoardAverageRating();

        return buildGameResponse(board, rows, cols, formattedScores, formattedComments, avgRating, boardAvgRating, scoreSaveResult);
    }

    private void updatePlayer(String player) {
        if (player != null && !player.isBlank()) {
            lastPlayer = player.trim();
            lastPlayerEmail = null;

            String sessionUsername = getSessionUsername();
            if (sameUsername(lastPlayer, sessionUsername)) {
                lastPlayerEmail = getSessionEmail();
            }
        }
    }

    private void startNewGameIfRequested(Boolean newGame, String difficulty, String boardId) {
        if (newGame == null) {
            return;
        }

        if (isReservedByAnotherUser(lastPlayer)) {
            throw new IllegalArgumentException("Username is reserved by a registered user. Please choose a different name.");
        }

        if (boardId != null && !boardId.isBlank()) {
            resetBoardFromTemplate(boardId.trim());
            return;
        }

        if (isRandomDifficulty(difficulty)) {
            resetRandomGame();
            return;
        }

        resetGame(difficulty);
    }

    private void resetGame(String difficulty) {
        resetGame(resolveSize(difficulty));
    }

    private void resetBoardFromTemplate(String boardId) {
        Map<String, Object> board = boardTemplateService
                .getBoard(boardId, getSessionUsername())
                .orElseThrow(() -> new IllegalArgumentException("Board not found"));

        Object cellsObject = board.get("cells");
        int[][] cells = cellsObject instanceof int[][]
                ? (int[][]) cellsObject
                : boardTemplateService.loadBoardCells(boardId, getSessionUsername());

        game = new Game(cells);
        startTime = System.currentTimeMillis();
        moves = 0;
        scoreSaved = false;
        currentBoardPublicId = boardId;
        currentBoardTitle = String.valueOf(board.getOrDefault("title", "Custom Board"));
        currentBoardAuthor = String.valueOf(board.getOrDefault("authorUsername", ""));
        currentBoardStatus = String.valueOf(board.getOrDefault("status", ""));
        currentBoardCustom = true;
    }

    private void resetRandomGame() {
        List<Map<String, Object>> approvedBoards = boardTemplateService.getApprovedBoards();
        int standardOptionCount = 3;
        int choice = ThreadLocalRandom.current().nextInt(approvedBoards.size() + standardOptionCount);

        if (choice < approvedBoards.size()) {
            Object publicId = approvedBoards.get(choice).get("publicId");
            if (publicId != null && !String.valueOf(publicId).isBlank()) {
                resetBoardFromTemplate(String.valueOf(publicId));
                return;
            }
        }

        resetGame(randomStandardSize());
    }

    private boolean isReservedByAnotherUser(String username) {
        if (username == null || username.isBlank() || sameUsername(username, "Anonymous")) {
            return false;
        }
        if (!authService.isUsernameTaken(username)) {
            return false;
        }

        return !sameUsername(username, getSessionUsername());
    }

    private String getSessionUsername() {
        Object username = session.getAttribute(AuthServiceRest.SESSION_USERNAME);
        return username instanceof String ? (String) username : null;
    }

    private String getSessionEmail() {
        Object email = session.getAttribute(AuthServiceRest.SESSION_EMAIL);
        return email instanceof String ? (String) email : null;
    }

    private boolean sameUsername(String first, String second) {
        return first != null && second != null && first.equalsIgnoreCase(second);
    }

    private boolean isRandomDifficulty(String difficulty) {
        return difficulty != null && "RANDOM".equalsIgnoreCase(difficulty.trim());
    }

    private void resetGame(int size) {
        game = new Game(size, size);
        startTime = System.currentTimeMillis();
        moves = 0;
        scoreSaved = false;
        currentBoardPublicId = null;
        currentBoardTitle = "Quick Game";
        currentBoardAuthor = null;
        currentBoardStatus = null;
        currentBoardCustom = false;
    }

    private int resolveSize(String difficulty) {
        if (difficulty == null) {
            return EASY_SIZE;
        }

        return switch (difficulty.toUpperCase(Locale.ROOT)) {
            case "MEDIUM" -> MEDIUM_SIZE;
            case "HARD" -> HARD_SIZE;
            default -> EASY_SIZE;
        };
    }

    private int randomStandardSize() {
        int[] sizes = { EASY_SIZE, MEDIUM_SIZE, HARD_SIZE };
        return sizes[ThreadLocalRandom.current().nextInt(sizes.length)];
    }

    private void applyMoveIfValid(Integer row, Integer col, Boolean horizontal, int rows, int cols) {
        if (game.getState() == GameState.SOLVED || row == null || col == null || horizontal == null) {
            return;
        }

        if (isValidMove(row, col, horizontal, rows, cols)) {
            game.makeMove(row, col, horizontal);
            moves++;
        }
    }

    private boolean isValidMove(int row, int col, boolean horizontal, int rows, int cols) {
        if (horizontal) {
            return row >= 0 && row <= rows && col >= 0 && col < cols;
        }

        return row >= 0 && row < rows && col >= 0 && col <= cols;
    }

    private ScoreSaveResult saveScoreIfSolved() {
        if (game.getState() != GameState.SOLVED || scoreSaved) {
            return ScoreSaveResult.notSaved();
        }

        int elapsed = (int) ((System.currentTimeMillis() - startTime) / 1000);
        int points = calculatePoints(elapsed);
        String scoreKey = currentScoreKey();
        Score savedScore = new Score(scoreKey, lastPlayer, points, new Date());

        scoreService.addScore(savedScore);

        int topScoreRank = resolveTopScoreRank(savedScore, scoreKey);

        if (lastPlayerEmail != null && !lastPlayerEmail.isBlank()) {
            saveGameHistory(elapsed, points);
        }

        BoardUnlockResult boardUnlockResult = unlockBoardAfterAuthorSolve();
        scoreSaved = true;
        return new ScoreSaveResult(true, points, topScoreRank, boardUnlockResult.justUnlocked);
    }

    private int calculatePoints(int elapsed) {
        return Math.max(1000 - elapsed * 2 - moves * 5, 10);
    }

    private void saveGameHistory(int elapsed, int points) {
        gameHistoryService.addGameHistory(new GameHistory(
                lastPlayer,
                lastPlayerEmail,
                GAME_NAME,
                points,
                new Date(),
                (long) elapsed * 1000,
                moves
        ));
        userProfileService.syncAchievements(lastPlayer);
    }

    private void saveCommentIfPresent(String comment) {
        if (comment != null && !comment.isBlank()) {
            commentService.addComment(new Comment(
                    GAME_NAME,
                    lastPlayer,
                    comment,
                    new Date(),
                    sameUsername(lastPlayer, getSessionUsername())
            ));
        }
    }

    private void saveRatingIfPresent(Integer rating) {
        if (rating == null || rating < 1 || rating > 5 || !currentBoardCustom || currentBoardPublicId == null || currentBoardPublicId.isBlank()) {
            return;
        }

        ratingService.setRating(new Rating(boardRatingKey(currentBoardPublicId), lastPlayer, rating, new Date()));
    }

    private List<Map<String, Object>> formatComments() {
        return commentService.getComments(GAME_NAME)
                .stream()
                .map(comment -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("player", comment.getPlayer());
                    item.put("comment", comment.getComment());
                    item.put("commentedOn", DATE_FMT.format(comment.getCommentedOn()));
                    item.put("verified", comment.isVerified());
                    return item;
                })
                .collect(Collectors.toList());
    }

    private List<Map<String, Object>> formatScores() {
        return scoreService.getTopScores(currentScoreKey())
                .stream()
                .map(score -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("player", score.getPlayer());
                    item.put("points", score.getPoints());
                    return item;
                })
                .collect(Collectors.toList());
    }

    private int resolveTopScoreRank(Score savedScore, String scoreKey) {
        List<Score> topScores = scoreService.getTopScores(scoreKey);
        for (int index = 0; index < topScores.size(); index++) {
            if (topScores.get(index).getIdent() == savedScore.getIdent()) {
                return index + 1;
            }
        }
        return 0;
    }

    private Map<String, Object> buildGameResponse(Board board,
                                                  int rows,
                                                  int cols,
                                                  List<Map<String, Object>> scores,
                                                  List<Map<String, Object>> comments,
                                                  double avgRating,
                                                  double boardAvgRating,
                                                  ScoreSaveResult scoreSaveResult) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("rows", rows);
        response.put("cols", cols);
        response.put("hEdges", buildHorizontalEdges(board, rows, cols));
        response.put("vEdges", buildVerticalEdges(board, rows, cols));
        response.put("cells", buildCells(board, rows, cols));
        response.put("solved", game.getState() == GameState.SOLVED);
        response.put("moves", moves);
        response.put("elapsed", (System.currentTimeMillis() - startTime) / 1000);
        response.put("player", lastPlayer);
        response.put("lastPlayer", lastPlayer);
        response.put("scores", scores);
        response.put("comments", comments);
        response.put("avgRating", avgRating);
        response.put("boardAvgRating", boardAvgRating);
        response.put("boardPublicId", currentBoardPublicId);
        response.put("boardTitle", currentBoardTitle);
        response.put("boardAuthor", currentBoardAuthor);
        response.put("boardStatus", currentBoardStatus);
        response.put("isCustomBoard", currentBoardCustom);
        response.put("scoreKey", currentScoreKey());
        response.put("canRateBoard", currentBoardCustom && currentBoardPublicId != null && !currentBoardPublicId.isBlank());
        response.put("boardJustUnlocked", scoreSaveResult.boardJustUnlocked);
        response.put("scoreJustSaved", scoreSaveResult.justSaved);
        response.put("lastScorePoints", scoreSaveResult.points);
        response.put("topScoreRank", scoreSaveResult.topScoreRank);
        return response;
    }

    private String currentScoreKey() {
        if (currentBoardCustom && currentBoardPublicId != null && !currentBoardPublicId.isBlank()) {
            return GAME_NAME + ":board:" + currentBoardPublicId;
        }

        Board board = game.getBoard();
        return GAME_NAME + ":standard:" + board.getRows() + "x" + board.getCols();
    }

    private static class ScoreSaveResult {
        private final boolean justSaved;
        private final int points;
        private final int topScoreRank;
        private final boolean boardJustUnlocked;

        private ScoreSaveResult(boolean justSaved, int points, int topScoreRank, boolean boardJustUnlocked) {
            this.justSaved = justSaved;
            this.points = points;
            this.topScoreRank = topScoreRank;
            this.boardJustUnlocked = boardJustUnlocked;
        }

        private static ScoreSaveResult notSaved() {
            return new ScoreSaveResult(false, 0, 0, false);
        }
    }

    private static class BoardUnlockResult {
        private final boolean justUnlocked;

        private BoardUnlockResult(boolean justUnlocked) {
            this.justUnlocked = justUnlocked;
        }
    }

    private BoardUnlockResult unlockBoardAfterAuthorSolve() {
        if (!currentBoardCustom || currentBoardPublicId == null || currentBoardPublicId.isBlank()) {
            return new BoardUnlockResult(false);
        }

        String sessionUsername = getSessionUsername();
        if (!sameUsername(sessionUsername, currentBoardAuthor)) {
            return new BoardUnlockResult(false);
        }

        String previousStatus = currentBoardStatus;
        Map<String, Object> board = boardTemplateService.markBoardSolvedByAuthor(sessionUsername, currentBoardPublicId);
        currentBoardStatus = String.valueOf(board.getOrDefault("status", currentBoardStatus));
        return new BoardUnlockResult("DRAFT".equalsIgnoreCase(previousStatus) && "SOLVING".equalsIgnoreCase(currentBoardStatus));
    }

    private double resolveCurrentBoardAverageRating() {
        if (!currentBoardCustom || currentBoardPublicId == null || currentBoardPublicId.isBlank()) {
            return 0;
        }
        return ratingService.getAverageRating(boardRatingKey(currentBoardPublicId));
    }

    private String boardRatingKey(String publicId) {
        return BOARD_RATING_PREFIX + publicId;
    }

    private String[][] buildHorizontalEdges(Board board, int rows, int cols) {
        String[][] horizontalEdges = new String[rows + 1][cols];
        for (int row = 0; row <= rows; row++) {
            for (int col = 0; col < cols; col++) {
                horizontalEdges[row][col] = board.getHorizontalEdgeState(row, col).name();
            }
        }
        return horizontalEdges;
    }

    private String[][] buildVerticalEdges(Board board, int rows, int cols) {
        String[][] verticalEdges = new String[rows][cols + 1];
        for (int row = 0; row < rows; row++) {
            for (int col = 0; col <= cols; col++) {
                verticalEdges[row][col] = board.getVerticalEdgeState(row, col).name();
            }
        }
        return verticalEdges;
    }

    private int[][] buildCells(Board board, int rows, int cols) {
        int[][] cells = new int[rows][cols];
        for (int row = 0; row < rows; row++) {
            for (int col = 0; col < cols; col++) {
                cells[row][col] = board.getCellValue(row, col);
            }
        }
        return cells;
    }
}
