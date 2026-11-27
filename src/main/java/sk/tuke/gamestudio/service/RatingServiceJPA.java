package sk.tuke.gamestudio.service;

import sk.tuke.gamestudio.entity.Rating;

import jakarta.persistence.*;
import jakarta.transaction.Transactional;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Transactional
public class RatingServiceJPA implements RatingService {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public void setRating(Rating rating) {
        List<Rating> existingRatings = findRatingsForPlayer(rating.getGame(), rating.getPlayer());
        if (existingRatings.isEmpty()) {
            entityManager.persist(rating);
            return;
        }

        Rating existing = existingRatings.get(0);
        existing.setPlayer(rating.getPlayer());
        existing.setRating(rating.getRating());
        existing.setRatedOn(rating.getRatedOn());
    }

    @Override
    public double getAverageRating(String game) {
        List<Rating> ratings = entityManager
                .createQuery("SELECT r FROM Rating r WHERE r.game = :game ORDER BY r.ident DESC", Rating.class)
                .setParameter("game", game)
                .getResultList();

        if (ratings.isEmpty()) {
            return 0;
        }

        Set<String> seenPlayers = new HashSet<>();
        int total = 0;
        int count = 0;

        for (Rating rating : ratings) {
            if (!seenPlayers.add(normalizedPlayer(rating.getPlayer()))) {
                continue;
            }
            total += rating.getRating();
            count++;
        }

        return count == 0 ? 0 : (double) total / count;
    }

    @Override
    public int getRating(String game, String player) {
        List<Rating> ratings = findRatingsForPlayer(game, player);
        return ratings.isEmpty() ? 0 : ratings.get(0).getRating();
    }

    @Override
    public void reset() {
        entityManager
                .createNamedQuery("Rating.resetRatings")
                .executeUpdate();
    }

    private List<Rating> findRatingsForPlayer(String game, String player) {
        return entityManager
                .createQuery(
                        "SELECT r FROM Rating r WHERE r.game = :game AND lower(r.player) = lower(:player) ORDER BY r.ident DESC",
                        Rating.class
                )
                .setParameter("game", game)
                .setParameter("player", player)
                .getResultList();
    }

    private String normalizedPlayer(String player) {
        return player == null ? "" : player.trim().toLowerCase(Locale.ROOT);
    }
}
