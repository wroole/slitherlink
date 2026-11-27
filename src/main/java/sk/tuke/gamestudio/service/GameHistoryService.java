package sk.tuke.gamestudio.service;

import sk.tuke.gamestudio.entity.GameHistory;
import java.util.List;

public interface GameHistoryService {
    void addGameHistory(GameHistory gameHistory) throws GameHistoryException;
    List<GameHistory> getGameHistoryByEmail(String email) throws GameHistoryException;
    void reset() throws GameHistoryException;
}
