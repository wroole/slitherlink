package sk.tuke.gamestudio.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface BoardTemplateService {
    Map<String, Object> createBoard(String username, Map<String, Object> payload) throws BoardTemplateException;
    Map<String, Object> updateBoard(String username, String publicId, Map<String, Object> payload) throws BoardTemplateException;
    Optional<Map<String, Object>> getBoard(String publicId, String viewerUsername) throws BoardTemplateException;
    List<Map<String, Object>> getBoardsForAuthor(String username, String viewerUsername) throws BoardTemplateException;
    List<Map<String, Object>> getSharedBoards(String username) throws BoardTemplateException;
    List<Map<String, Object>> getApprovedBoards() throws BoardTemplateException;
    List<Map<String, Object>> getReviewQueue(String username) throws BoardTemplateException;
    Map<String, Object> deleteBoard(String username, String publicId) throws BoardTemplateException;
    Map<String, Object> markBoardSolvedByAuthor(String username, String publicId) throws BoardTemplateException;
    Map<String, Object> submitBoard(String username, String publicId) throws BoardTemplateException;
    Map<String, Object> reviewBoard(String username, String publicId, String decision) throws BoardTemplateException;
    int[][] loadBoardCells(String publicId, String viewerUsername) throws BoardTemplateException;
    void reset() throws BoardTemplateException;
}
