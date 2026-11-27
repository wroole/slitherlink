package sk.tuke.gamestudio.entity;

import org.hibernate.annotations.NamedQuery;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Date;

@Entity
@NamedQuery(
        name = "Comment.getComments",
        query = "SELECT c FROM Comment c WHERE c.game = :game ORDER BY c.commentedOn DESC"
)
@NamedQuery(
        name = "Comment.resetComments",
        query = "DELETE FROM Comment"
)
public class Comment implements Serializable {
    @Id
    @GeneratedValue
    private int ident;
    private String game;
    private String player;
    private String comment;
    private Date commentedOn;
    private Boolean verified = false;

    public Comment(){}

    public Comment(String game, String player, String comment, Date commentedOn) {
        this(game, player, comment, commentedOn, false);
    }

    public Comment(String game, String player, String comment, Date commentedOn, boolean verified) {
        this.game = game;
        this.player = player;
        this.comment = comment;
        this.commentedOn = commentedOn;
        this.verified = verified;
    }

    public int getIdent() { return ident; }

    public void setIdent(int ident) { this.ident = ident; }

    public String getGame() {
        return game;
    }

    public void setGame(String game) {
        this.game = game;
    }

    public String getPlayer() {
        return player;
    }

    public void setPlayer(String player) {
        this.player = player;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public Date getCommentedOn() {
        return commentedOn;
    }

    public void setCommentedOn(Date commentedOn) {
        this.commentedOn = commentedOn;
    }

    public boolean isVerified() {
        return Boolean.TRUE.equals(verified);
    }

    public void setVerified(boolean verified) {
        this.verified = verified;
    }

    @Override
    public String toString() {
        return "Comment{" +
                "game='" + game + '\'' +
                ", player='" + player + '\'' +
                ", comment='" + comment + '\'' +
                ", verified=" + isVerified() +
                ", commentedOn=" + commentedOn +
                '}';
    }
}
