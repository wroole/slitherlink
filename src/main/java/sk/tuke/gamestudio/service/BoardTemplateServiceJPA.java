package sk.tuke.gamestudio.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import sk.tuke.gamestudio.entity.AppUser;
import sk.tuke.gamestudio.entity.BoardTemplate;
import sk.tuke.gamestudio.entity.BoardTemplateStatus;
import sk.tuke.gamestudio.entity.BoardTemplateVisibility;
import sk.tuke.gamestudio.entity.Friendship;
import sk.tuke.gamestudio.entity.UserRole;

import java.util.ArrayList;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Transactional
public class BoardTemplateServiceJPA implements BoardTemplateService {
    @PersistenceContext
    private EntityManager entityManager;

    @Autowired
    private RatingService ratingService;

    @Override
    public Map<String, Object> createBoard(String username, Map<String, Object> payload) {
        AppUser author = requireUser(username);
        BoardPayload boardPayload = readPayload(payload);
        Date now = new Date();

        BoardTemplate board = new BoardTemplate();
        board.setPublicId(UUID.randomUUID().toString());
        board.setAuthorUsername(author.getUsername());
        board.setTitle(boardPayload.title);
        board.setDescription(boardPayload.description);
        board.setRows(boardPayload.rows);
        board.setCols(boardPayload.cols);
        board.setCluesData(serializeCells(boardPayload.cells));
        board.setVisibility(BoardTemplateVisibility.PRIVATE);
        board.setStatus(BoardTemplateStatus.DRAFT);
        board.setCreatedAt(now);
        board.setUpdatedAt(now);

        entityManager.persist(board);
        return boardMap(board, username, true);
    }

    @Override
    public Map<String, Object> updateBoard(String username, String publicId, Map<String, Object> payload) {
        BoardTemplate board = requireBoard(publicId);
        requireAuthor(username, board);
        if (!board.getStatus().isEditable()) {
            throw new BoardTemplateException("Submitted boards must be reviewed before editing");
        }

        BoardPayload boardPayload = readPayload(payload);
        boolean boardLayoutChanged = hasBoardLayoutChanged(board, boardPayload);

        board.setTitle(boardPayload.title);
        board.setDescription(boardPayload.description);
        board.setRows(boardPayload.rows);
        board.setCols(boardPayload.cols);
        board.setCluesData(serializeCells(boardPayload.cells));

        if (boardLayoutChanged) {
            board.setVisibility(BoardTemplateVisibility.PRIVATE);
            board.setStatus(BoardTemplateStatus.DRAFT);
        } else {
            board.setVisibility(resolveUpdatedVisibility(board, boardPayload.visibility));
        }

        board.setUpdatedAt(new Date());

        return boardMap(board, username, true);
    }

    @Override
    public Optional<Map<String, Object>> getBoard(String publicId, String viewerUsername) {
        Optional<BoardTemplate> board = findBoard(publicId);
        if (board.isEmpty()) {
            return Optional.empty();
        }
        requireAccess(board.get(), viewerUsername);
        return Optional.of(boardMap(board.get(), viewerUsername, true));
    }

    @Override
    public List<Map<String, Object>> getBoardsForAuthor(String username, String viewerUsername) {
        requireAuthorOrModerator(username, viewerUsername);

        List<BoardTemplate> boards = entityManager
                .createNamedQuery("BoardTemplate.getByAuthorUsername", BoardTemplate.class)
                .setParameter("username", username)
                .getResultList();

        List<Map<String, Object>> result = new ArrayList<>();
        for (BoardTemplate board : boards) {
            result.add(boardMap(board, viewerUsername, true));
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> getSharedBoards(String username) {
        requireUser(username);
        List<BoardTemplate> boards = entityManager
                .createNamedQuery("BoardTemplate.getSharedBoards", BoardTemplate.class)
                .setParameter("visibleStates", List.of(
                        BoardTemplateVisibility.FRIENDS,
                        BoardTemplateVisibility.PUBLIC
                ))
                .setParameter("username", username)
                .getResultList();

        List<Map<String, Object>> result = new ArrayList<>();
        for (BoardTemplate board : boards) {
            BoardTemplateVisibility visibility = normalizeVisibility(board.getVisibility());
            if (visibility == BoardTemplateVisibility.PUBLIC || isAcceptedFriend(username, board.getAuthorUsername())) {
                result.add(boardMap(board, username, true));
            }
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> getApprovedBoards() {
        List<BoardTemplate> boards = entityManager
                .createNamedQuery("BoardTemplate.getApprovedBoards", BoardTemplate.class)
                .setParameter("status", BoardTemplateStatus.APPROVED)
                .setParameter("visibility", BoardTemplateVisibility.PUBLIC)
                .getResultList();

        List<Map<String, Object>> result = new ArrayList<>();
        for (BoardTemplate board : boards) {
            result.add(boardMap(board, null, true));
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> getReviewQueue(String username) {
        requireModerator(username);
        List<BoardTemplate> boards = entityManager
                .createNamedQuery("BoardTemplate.getReviewQueue", BoardTemplate.class)
                .setParameter("status", BoardTemplateStatus.SUBMITTED)
                .getResultList();

        List<Map<String, Object>> result = new ArrayList<>();
        for (BoardTemplate board : boards) {
            result.add(boardMap(board, username, true));
        }
        return result;
    }

    @Override
    public Map<String, Object> deleteBoard(String username, String publicId) {
        BoardTemplate board = requireBoard(publicId);
        requireAuthor(username, board);
        Map<String, Object> deleted = boardMap(board, username, false);
        entityManager.remove(board);
        return deleted;
    }

    @Override
    public Map<String, Object> markBoardSolvedByAuthor(String username, String publicId) {
        BoardTemplate board = requireBoard(publicId);
        requireAuthor(username, board);

        if (board.getStatus() == BoardTemplateStatus.DRAFT || board.getStatus() == BoardTemplateStatus.REJECTED) {
            board.setStatus(BoardTemplateStatus.SOLVING);
            board.setUpdatedAt(new Date());
        }

        return boardMap(board, username, true);
    }

    @Override
    public Map<String, Object> submitBoard(String username, String publicId) {
        BoardTemplate board = requireBoard(publicId);
        requireAuthor(username, board);

        if (board.getStatus() != BoardTemplateStatus.SOLVING) {
            throw new BoardTemplateException("Only boards solved by their author can be submitted");
        }

        board.setStatus(BoardTemplateStatus.SUBMITTED);
        board.setUpdatedAt(new Date());
        return boardMap(board, username, true);
    }

    @Override
    public Map<String, Object> reviewBoard(String username, String publicId, String decision) {
        requireModerator(username);
        BoardTemplate board = requireBoard(publicId);
        if (board.getStatus() != BoardTemplateStatus.SUBMITTED) {
            throw new BoardTemplateException("Board is not waiting for review");
        }

        String normalizedDecision = decision == null ? "" : decision.trim().toLowerCase(Locale.ROOT);
        if ("approve".equals(normalizedDecision)) {
            board.setStatus(BoardTemplateStatus.APPROVED);
        } else if ("reject".equals(normalizedDecision)) {
            board.setStatus(BoardTemplateStatus.REJECTED);
        } else {
            throw new BoardTemplateException("Unknown review decision");
        }

        board.setUpdatedAt(new Date());
        return boardMap(board, username, true);
    }

    @Override
    public int[][] loadBoardCells(String publicId, String viewerUsername) {
        BoardTemplate board = requireBoard(publicId);
        requireAccess(board, viewerUsername);
        return deserializeCells(board.getCluesData(), board.getRows(), board.getCols());
    }

    @Override
    public void reset() {
        entityManager.createNamedQuery("BoardTemplate.resetAll").executeUpdate();
    }

    private BoardPayload readPayload(Map<String, Object> payload) {
        if (payload == null) {
            throw new BoardTemplateException("Board payload is required");
        }

        int[][] cells = readCells(payload.get("cells"));
        int rows = cells.length;
        int cols = cells[0].length;
        if (rows < 1 || cols < 1 || rows > 15 || cols > 15) {
            throw new BoardTemplateException("Board must be between 1x1 and 15x15");
        }

        BoardPayload boardPayload = new BoardPayload();
        boardPayload.cells = cells;
        boardPayload.rows = rows;
        boardPayload.cols = cols;
        boardPayload.title = sanitizeTitle(payload.get("title"));
        boardPayload.description = sanitizeDescription(payload.get("description"));
        boardPayload.visibility = readVisibility(payload.get("visibility"));
        return boardPayload;
    }

    private String sanitizeTitle(Object value) {
        String title = value == null ? "" : String.valueOf(value).trim();
        if (title.isBlank()) {
            throw new BoardTemplateException("Board title is required");
        }
        if (title.length() > 80) {
            throw new BoardTemplateException("Board title must be 80 characters or less");
        }
        return title;
    }

    private String sanitizeDescription(Object value) {
        String description = value == null ? "" : String.valueOf(value).trim();
        if (description.length() > 500) {
            throw new BoardTemplateException("Board description must be 500 characters or less");
        }
        return description;
    }

    private BoardTemplateVisibility readVisibility(Object value) {
        if (value == null) {
            return BoardTemplateVisibility.PRIVATE;
        }

        String normalized = String.valueOf(value).trim().toUpperCase(Locale.ROOT);
        try {
            BoardTemplateVisibility visibility = BoardTemplateVisibility.valueOf(normalized);
            if (visibility == BoardTemplateVisibility.PRIVATE
                    || visibility == BoardTemplateVisibility.FRIENDS
                    || visibility == BoardTemplateVisibility.PUBLIC) {
                return visibility;
            }
        } catch (IllegalArgumentException exception) {
        }

        throw new BoardTemplateException("Board visibility can only be private, friends or public");
    }

    private int[][] readCells(Object raw) {
        if (!(raw instanceof List<?> rows) || rows.isEmpty()) {
            throw new BoardTemplateException("Board cells are required");
        }

        int[][] cells = new int[rows.size()][];
        int expectedCols = -1;
        for (int rowIndex = 0; rowIndex < rows.size(); rowIndex++) {
            Object rowValue = rows.get(rowIndex);
            if (!(rowValue instanceof List<?> cols) || cols.isEmpty()) {
                throw new BoardTemplateException("Each board row must contain cells");
            }

            if (expectedCols == -1) {
                expectedCols = cols.size();
            } else if (cols.size() != expectedCols) {
                throw new BoardTemplateException("Board rows must have the same width");
            }

            cells[rowIndex] = new int[cols.size()];
            for (int colIndex = 0; colIndex < cols.size(); colIndex++) {
                cells[rowIndex][colIndex] = readClueValue(cols.get(colIndex));
            }
        }

        return cells;
    }

    private int readClueValue(Object raw) {
        if (!(raw instanceof Number number)) {
            throw new BoardTemplateException("Board cells must be numbers");
        }
        int value = number.intValue();
        if (value < -1 || value > 3) {
            throw new BoardTemplateException("Board clue values must be between -1 and 3");
        }
        return value;
    }

    private String serializeCells(int[][] cells) {
        StringBuilder builder = new StringBuilder();
        for (int row = 0; row < cells.length; row++) {
            if (row > 0) {
                builder.append(';');
            }
            for (int col = 0; col < cells[row].length; col++) {
                if (col > 0) {
                    builder.append(',');
                }
                builder.append(cells[row][col]);
            }
        }
        return builder.toString();
    }

    private int[][] deserializeCells(String serialized, int rows, int cols) {
        if (serialized == null || serialized.isBlank()) {
            throw new BoardTemplateException("Board clues are missing");
        }

        String[] rowChunks = serialized.split(";");
        if (rowChunks.length != rows) {
            throw new BoardTemplateException("Stored board row count is invalid");
        }

        int[][] cells = new int[rows][cols];
        for (int row = 0; row < rows; row++) {
            String[] colChunks = rowChunks[row].split(",");
            if (colChunks.length != cols) {
                throw new BoardTemplateException("Stored board column count is invalid");
            }
            for (int col = 0; col < cols; col++) {
                cells[row][col] = Integer.parseInt(colChunks[col]);
            }
        }
        return cells;
    }

    private Optional<BoardTemplate> findBoard(String publicId) {
        if (publicId == null || publicId.isBlank()) {
            return Optional.empty();
        }
        try {
            return Optional.of((BoardTemplate) entityManager
                    .createNamedQuery("BoardTemplate.getByPublicId")
                    .setParameter("publicId", publicId.trim())
                    .getSingleResult());
        } catch (NoResultException exception) {
            return Optional.empty();
        }
    }

    private BoardTemplate requireBoard(String publicId) {
        return findBoard(publicId).orElseThrow(() -> new BoardTemplateException("Board not found"));
    }

    private AppUser requireUser(String username) {
        if (username == null || username.isBlank()) {
            throw new BoardTemplateException("User is required");
        }
        try {
            AppUser user = (AppUser) entityManager
                    .createNamedQuery("AppUser.getByUsername")
                    .setParameter("username", username)
                    .getSingleResult();
            if (user.getRole() == null) {
                user.setRole(UserRole.PLAYER);
            }
            return user;
        } catch (NoResultException exception) {
            throw new BoardTemplateException("User not found");
        }
    }

    private void requireAuthor(String username, BoardTemplate board) {
        if (!sameUsername(username, board.getAuthorUsername())) {
            throw new BoardTemplateException("You can only edit your own boards");
        }
    }

    private void requireAuthorOrModerator(String authorUsername, String viewerUsername) {
        if (sameUsername(authorUsername, viewerUsername)) {
            return;
        }
        requireModerator(viewerUsername);
    }

    private void requireModerator(String username) {
        AppUser user = requireUser(username);
        if (user.getRole() == null || !user.getRole().canModerateBoards()) {
            throw new BoardTemplateException("Moderator access required");
        }
    }

    private void requireAccess(BoardTemplate board, String viewerUsername) {
        BoardTemplateVisibility visibility = normalizeVisibility(board.getVisibility());

        if (viewerUsername != null && !viewerUsername.isBlank()) {
            if (sameUsername(board.getAuthorUsername(), viewerUsername)) {
                return;
            }

            Optional<AppUser> viewer = findUser(viewerUsername);
            if (viewer.isPresent() && viewer.get().getRole() != null && viewer.get().getRole().canModerateBoards()) {
                return;
            }
        }

        if (visibility == BoardTemplateVisibility.PUBLIC) {
            return;
        }

        if (visibility == BoardTemplateVisibility.FRIENDS && isAcceptedFriend(viewerUsername, board.getAuthorUsername())) {
            return;
        }

        throw new BoardTemplateException("Board is not available");
    }

    private Optional<AppUser> findUser(String username) {
        if (username == null || username.isBlank()) {
            return Optional.empty();
        }
        try {
            AppUser user = (AppUser) entityManager
                    .createNamedQuery("AppUser.getByUsername")
                    .setParameter("username", username)
                    .getSingleResult();
            if (user.getRole() == null) {
                user.setRole(UserRole.PLAYER);
            }
            return Optional.of(user);
        } catch (NoResultException exception) {
            return Optional.empty();
        }
    }

    private boolean isAcceptedFriend(String viewerUsername, String authorUsername) {
        if (viewerUsername == null || viewerUsername.isBlank() || authorUsername == null || authorUsername.isBlank()) {
            return false;
        }
        if (sameUsername(viewerUsername, authorUsername)) {
            return true;
        }

        List<Friendship> friendships = entityManager
                .createNamedQuery("Friendship.findBetween", Friendship.class)
                .setParameter("first", viewerUsername)
                .setParameter("second", authorUsername)
                .setMaxResults(1)
                .getResultList();

        return !friendships.isEmpty() && Friendship.STATUS_ACCEPTED.equals(friendships.get(0).getStatus());
    }

    private Map<String, Object> boardMap(BoardTemplate board, String viewerUsername, boolean includeCells) {
        Map<String, Object> item = new LinkedHashMap<>();
        boolean owner = sameUsername(board.getAuthorUsername(), viewerUsername);
        boolean moderator = viewerUsername != null && findUser(viewerUsername)
                .map(AppUser::getRole)
                .map(UserRole::canModerateBoards)
                .orElse(false);
        BoardTemplateVisibility visibility = normalizeVisibility(board.getVisibility());

        item.put("publicId", board.getPublicId());
        item.put("authorUsername", board.getAuthorUsername());
        item.put("title", board.getTitle());
        item.put("description", board.getDescription() == null ? "" : board.getDescription());
        item.put("rows", board.getRows());
        item.put("cols", board.getCols());
        item.put("status", board.getStatus().name());
        item.put("visibility", visibility.name());
        item.put("createdAt", board.getCreatedAt());
        item.put("updatedAt", board.getUpdatedAt());
        item.put("isOwner", owner);
        item.put("canDelete", owner);
        item.put("canConfigureVisibility", owner && (board.getStatus() == BoardTemplateStatus.SOLVING || board.getStatus() == BoardTemplateStatus.APPROVED));
        item.put("canSubmit", owner && board.getStatus() == BoardTemplateStatus.SOLVING);
        item.put("canReview", moderator && board.getStatus() == BoardTemplateStatus.SUBMITTED);
        item.put("avgRating", ratingService.getAverageRating(ratingKey(board.getPublicId())));
        if (includeCells) {
            item.put("cells", deserializeCells(board.getCluesData(), board.getRows(), board.getCols()));
        }
        return item;
    }

    private boolean sameUsername(String first, String second) {
        return first != null && second != null && first.equalsIgnoreCase(second);
    }

    private BoardTemplateVisibility normalizeVisibility(BoardTemplateVisibility visibility) {
        if (visibility == null) {
            return BoardTemplateVisibility.PUBLIC;
        }
        return visibility;
    }

    private boolean hasBoardLayoutChanged(BoardTemplate board, BoardPayload payload) {
        if (board.getRows() != payload.rows || board.getCols() != payload.cols) {
            return true;
        }

        int[][] stored = deserializeCells(board.getCluesData(), board.getRows(), board.getCols());
        if (stored.length != payload.cells.length) {
            return true;
        }

        for (int row = 0; row < stored.length; row++) {
            if (stored[row].length != payload.cells[row].length) {
                return true;
            }
            for (int col = 0; col < stored[row].length; col++) {
                if (stored[row][col] != payload.cells[row][col]) {
                    return true;
                }
            }
        }

        return false;
    }

    private BoardTemplateVisibility resolveUpdatedVisibility(BoardTemplate board, BoardTemplateVisibility requestedVisibility) {
        if (board.getStatus() != BoardTemplateStatus.SOLVING && board.getStatus() != BoardTemplateStatus.APPROVED) {
            return BoardTemplateVisibility.PRIVATE;
        }
        return requestedVisibility == null ? normalizeVisibility(board.getVisibility()) : requestedVisibility;
    }

    private String ratingKey(String publicId) {
        return "board:" + publicId;
    }

    private static class BoardPayload {
        private String title;
        private String description;
        private int rows;
        private int cols;
        private int[][] cells;
        private BoardTemplateVisibility visibility;
    }
}
