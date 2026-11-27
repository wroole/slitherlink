package sk.tuke.gamestudio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;

import java.io.Serializable;
import java.util.Date;

@Entity
@Table(name = "board_templates")
@NamedQuery(
        name = "BoardTemplate.resetAll",
        query = "DELETE FROM BoardTemplate"
)
@NamedQuery(
        name = "BoardTemplate.getByPublicId",
        query = "SELECT b FROM BoardTemplate b WHERE b.publicId = :publicId"
)
@NamedQuery(
        name = "BoardTemplate.getByAuthorUsername",
        query = "SELECT b FROM BoardTemplate b WHERE lower(b.authorUsername) = lower(:username) ORDER BY b.updatedAt DESC"
)
@NamedQuery(
        name = "BoardTemplate.getSharedBoards",
        query = "SELECT b FROM BoardTemplate b WHERE b.visibility IN :visibleStates AND lower(b.authorUsername) <> lower(:username) ORDER BY b.updatedAt DESC"
)
@NamedQuery(
        name = "BoardTemplate.getApprovedBoards",
        query = "SELECT b FROM BoardTemplate b WHERE b.status = :status AND b.visibility = :visibility ORDER BY b.updatedAt DESC"
)
@NamedQuery(
        name = "BoardTemplate.getReviewQueue",
        query = "SELECT b FROM BoardTemplate b WHERE b.status = :status ORDER BY b.updatedAt ASC"
)
public class BoardTemplate implements Serializable {
    @Id
    @GeneratedValue
    private int ident;

    @Column(name = "public_id", nullable = false, unique = true, length = 36)
    private String publicId;

    @Column(name = "author_username", nullable = false, length = 24)
    private String authorUsername;

    @Column(nullable = false, length = 80)
    private String title;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private int rows;

    @Column(nullable = false)
    private int cols;

    @Column(name = "clues_data", nullable = false, length = 200000)
    private String cluesData;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BoardTemplateVisibility visibility;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BoardTemplateStatus status;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "created_at", nullable = false)
    private Date createdAt;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "updated_at", nullable = false)
    private Date updatedAt;

    public int getIdent() {
        return ident;
    }

    public void setIdent(int ident) {
        this.ident = ident;
    }

    public String getPublicId() {
        return publicId;
    }

    public void setPublicId(String publicId) {
        this.publicId = publicId;
    }

    public String getAuthorUsername() {
        return authorUsername;
    }

    public void setAuthorUsername(String authorUsername) {
        this.authorUsername = authorUsername;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public int getRows() {
        return rows;
    }

    public void setRows(int rows) {
        this.rows = rows;
    }

    public int getCols() {
        return cols;
    }

    public void setCols(int cols) {
        this.cols = cols;
    }

    public String getCluesData() {
        return cluesData;
    }

    public void setCluesData(String cluesData) {
        this.cluesData = cluesData;
    }

    public BoardTemplateVisibility getVisibility() {
        return visibility;
    }

    public void setVisibility(BoardTemplateVisibility visibility) {
        this.visibility = visibility;
    }

    public BoardTemplateStatus getStatus() {
        return status;
    }

    public void setStatus(BoardTemplateStatus status) {
        this.status = status;
    }

    public Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }

    public Date getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Date updatedAt) {
        this.updatedAt = updatedAt;
    }
}
