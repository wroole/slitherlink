package sk.tuke.gamestudio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;

import java.io.Serializable;
import java.util.Date;

@Entity
@Table(name = "game_history")
@NamedQuery(
        name = "GameHistory.getByEmail",
        query = "SELECT g FROM GameHistory g WHERE lower(g.email) = lower(:email) ORDER BY g.playedOn DESC"
)
@NamedQuery(
        name = "GameHistory.resetAll",
        query = "DELETE FROM GameHistory"
)
public class GameHistory implements Serializable {
    @Id
    @GeneratedValue
    private int ident;

    @Column(nullable = true, length = 120)
    private String email;

    @Column(nullable = false, length = 24)
    private String username;

    @Column(nullable = false, length = 50)
    private String gameName;

    @Column(nullable = false)
    private int points;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "played_on", nullable = false)
    private Date playedOn;

    @Column(nullable = false)
    private long duration;

    @Column(nullable = false)
    private int moveCount;

    public GameHistory() {
    }

    public GameHistory(String email, String gameName, int points, Date playedOn, long duration, int moveCount) {
        this(null, email, gameName, points, playedOn, duration, moveCount);
    }

    public GameHistory(String username, String email, String gameName, int points, Date playedOn, long duration, int moveCount) {
        this.username = username;
        this.email = email;
        this.gameName = gameName;
        this.points = points;
        this.playedOn = playedOn;
        this.duration = duration;
        this.moveCount = moveCount;
    }

    public int getIdent() {
        return ident;
    }

    public void setIdent(int ident) {
        this.ident = ident;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getGameName() {
        return gameName;
    }

    public void setGameName(String gameName) {
        this.gameName = gameName;
    }

    public int getPoints() {
        return points;
    }

    public void setPoints(int points) {
        this.points = points;
    }

    public Date getPlayedOn() {
        return playedOn;
    }

    public void setPlayedOn(Date playedOn) {
        this.playedOn = playedOn;
    }

    public long getDuration() {
        return duration;
    }

    public void setDuration(long duration) {
        this.duration = duration;
    }

    public int getMoveCount() {
        return moveCount;
    }

    public void setMoveCount(int moveCount) {
        this.moveCount = moveCount;
    }

    @Override
    public String toString() {
        return "GameHistory{" +
                "ident=" + ident +
                ", email='" + email + '\'' +
                ", username='" + username + '\'' +
                ", gameName='" + gameName + '\'' +
                ", points=" + points +
                ", playedOn=" + playedOn +
                ", duration=" + duration +
                ", moveCount=" + moveCount +
                '}';
    }
}
