package sk.tuke.gamestudio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.UniqueConstraint;

import java.io.Serializable;
import java.util.Date;

@Entity
@Table(
        name = "user_friendships",
        uniqueConstraints = @UniqueConstraint(columnNames = {"requester_username", "recipient_username"})
)
@NamedQuery(
        name = "Friendship.findBetween",
        query = "SELECT f FROM Friendship f WHERE " +
                "(lower(f.requesterUsername) = lower(:first) AND lower(f.recipientUsername) = lower(:second)) OR " +
                "(lower(f.requesterUsername) = lower(:second) AND lower(f.recipientUsername) = lower(:first))"
)
@NamedQuery(
        name = "Friendship.findForViewerAndTargets",
        query = "SELECT f FROM Friendship f WHERE " +
                "(lower(f.requesterUsername) = :viewerUsername AND lower(f.recipientUsername) IN :targetUsernames) OR " +
                "(lower(f.recipientUsername) = :viewerUsername AND lower(f.requesterUsername) IN :targetUsernames)"
)
@NamedQuery(
        name = "Friendship.getAcceptedForUser",
        query = "SELECT f FROM Friendship f WHERE " +
                "(lower(f.requesterUsername) = lower(:username) OR lower(f.recipientUsername) = lower(:username)) " +
                "AND f.status = 'ACCEPTED' ORDER BY f.createdAt DESC"
)
@NamedQuery(
        name = "Friendship.getIncomingPendingForUser",
        query = "SELECT f FROM Friendship f WHERE lower(f.recipientUsername) = lower(:username) " +
                "AND f.status = 'PENDING' ORDER BY f.createdAt DESC"
)
@NamedQuery(
        name = "Friendship.getOutgoingPendingForUser",
        query = "SELECT f FROM Friendship f WHERE lower(f.requesterUsername) = lower(:username) " +
                "AND f.status = 'PENDING' ORDER BY f.createdAt DESC"
)
@NamedQuery(
        name = "Friendship.resetAll",
        query = "DELETE FROM Friendship"
)
public class Friendship implements Serializable {
    public static final String STATUS_PENDING = "PENDING";
    public static final String STATUS_ACCEPTED = "ACCEPTED";

    @Id
    @GeneratedValue
    private int ident;

    @Column(name = "requester_username", nullable = false, length = 24)
    private String requesterUsername;

    @Column(name = "recipient_username", nullable = false, length = 24)
    private String recipientUsername;

    @Column(nullable = false, length = 20)
    private String status;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "created_at", nullable = false)
    private Date createdAt;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "responded_at")
    private Date respondedAt;

    public Friendship() {
    }

    public Friendship(String requesterUsername, String recipientUsername, String status, Date createdAt) {
        this.requesterUsername = requesterUsername;
        this.recipientUsername = recipientUsername;
        this.status = status;
        this.createdAt = createdAt;
    }

    public int getIdent() {
        return ident;
    }

    public void setIdent(int ident) {
        this.ident = ident;
    }

    public String getRequesterUsername() {
        return requesterUsername;
    }

    public void setRequesterUsername(String requesterUsername) {
        this.requesterUsername = requesterUsername;
    }

    public String getRecipientUsername() {
        return recipientUsername;
    }

    public void setRecipientUsername(String recipientUsername) {
        this.recipientUsername = recipientUsername;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }

    public Date getRespondedAt() {
        return respondedAt;
    }

    public void setRespondedAt(Date respondedAt) {
        this.respondedAt = respondedAt;
    }
}
