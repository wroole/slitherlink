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
        name = "user_achievements",
        uniqueConstraints = @UniqueConstraint(columnNames = {"username", "badge_code"})
)
@NamedQuery(
        name = "UserAchievement.getByUsername",
        query = "SELECT a FROM UserAchievement a WHERE lower(a.username) = lower(:username) ORDER BY a.achievedAt DESC"
)
@NamedQuery(
        name = "UserAchievement.existsByUsernameAndCode",
        query = "SELECT COUNT(a) FROM UserAchievement a WHERE lower(a.username) = lower(:username) AND a.badgeCode = :badgeCode"
)
@NamedQuery(
        name = "UserAchievement.resetAll",
        query = "DELETE FROM UserAchievement"
)
public class UserAchievement implements Serializable {
    @Id
    @GeneratedValue
    private int ident;

    @Column(nullable = false, length = 24)
    private String username;

    @Column(name = "badge_code", nullable = false, length = 40)
    private String badgeCode;

    @Column(name = "badge_type", nullable = false, length = 30)
    private String badgeType;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(nullable = false, length = 12)
    private String icon;

    @Column(nullable = false, length = 240)
    private String description;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "achieved_at", nullable = false)
    private Date achievedAt;

    public UserAchievement() {
    }

    public UserAchievement(String username, String badgeCode, String badgeType, String name, String icon, String description, Date achievedAt) {
        this.username = username;
        this.badgeCode = badgeCode;
        this.badgeType = badgeType;
        this.name = name;
        this.icon = icon;
        this.description = description;
        this.achievedAt = achievedAt;
    }

    public int getIdent() {
        return ident;
    }

    public void setIdent(int ident) {
        this.ident = ident;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getBadgeCode() {
        return badgeCode;
    }

    public void setBadgeCode(String badgeCode) {
        this.badgeCode = badgeCode;
    }

    public String getBadgeType() {
        return badgeType;
    }

    public void setBadgeType(String badgeType) {
        this.badgeType = badgeType;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Date getAchievedAt() {
        return achievedAt;
    }

    public void setAchievedAt(Date achievedAt) {
        this.achievedAt = achievedAt;
    }
}
