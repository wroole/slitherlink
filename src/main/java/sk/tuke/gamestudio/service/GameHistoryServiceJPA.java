package sk.tuke.gamestudio.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import sk.tuke.gamestudio.entity.GameHistory;

import java.util.List;

@Transactional
@Service
public class GameHistoryServiceJPA implements GameHistoryService {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public void addGameHistory(GameHistory gameHistory) {
        if (gameHistory == null) {
            throw new GameHistoryException("GameHistory cannot be null");
        }
        if (gameHistory.getGameName() == null || gameHistory.getGameName().isBlank()) {
            throw new GameHistoryException("Game name is required");
        }
        if (gameHistory.getPlayedOn() == null) {
            throw new GameHistoryException("Played on date is required");
        }
        if (gameHistory.getEmail() == null || gameHistory.getEmail().isBlank()) {
            return;
        }
        if (gameHistory.getUsername() == null || gameHistory.getUsername().isBlank()) {
            throw new GameHistoryException("Username is required");
        }

        entityManager.persist(gameHistory);
    }

    @Override
    public List<GameHistory> getGameHistoryByEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new GameHistoryException("Email is required");
        }

        try {
            return entityManager
                    .createNamedQuery("GameHistory.getByEmail", GameHistory.class)
                    .setParameter("email", email)
                    .getResultList();
        } catch (Exception e) {
            throw new GameHistoryException("Failed to fetch game history", e);
        }
    }

    @Override
    public void reset() {
        entityManager.createNamedQuery("GameHistory.resetAll").executeUpdate();
    }
}
