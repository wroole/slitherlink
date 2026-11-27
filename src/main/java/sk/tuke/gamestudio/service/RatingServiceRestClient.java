package sk.tuke.gamestudio.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.client.RestTemplate;
import sk.tuke.gamestudio.entity.Rating;

public class RatingServiceRestClient implements RatingService {

    private final String url = "http://localhost:8080/api/rating";

    @Autowired
    private RestTemplate restTemplate;

    @Override
    public void setRating(Rating rating) {
        restTemplate.postForEntity(url, rating, Rating.class);
    }

    @Override
    public double getAverageRating(String game) {
        Double result = restTemplate.getForObject(
                url + "/average/" + game,
                Double.class
        );
        return result == null ? 0 : result;
    }

    @Override
    public int getRating(String game, String player) {
        return restTemplate.getForObject(
                url + "/" + game + "/" + player,
                Integer.class
        );
    }

    @Override
    public void reset() {
        throw new UnsupportedOperationException();
    }
}
