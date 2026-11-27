package sk.tuke.gamestudio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.Transient;

import java.io.Serializable;
import java.util.Date;

@Entity
@Table(name = "app_users")
@NamedQuery(
        name = "AppUser.existsByUsername",
        query = "SELECT COUNT(u) FROM AppUser u WHERE lower(u.username) = lower(:username)"
)
@NamedQuery(
        name = "AppUser.existsByEmail",
        query = "SELECT COUNT(u) FROM AppUser u WHERE lower(u.email) = lower(:email)"
)
@NamedQuery(
        name = "AppUser.resetUsers",
        query = "DELETE FROM AppUser"
)
@NamedQuery(
        name = "AppUser.getByUsername",
        query = "SELECT u FROM AppUser u WHERE lower(u.username) = lower(:username)"
)
@NamedQuery(
        name = "AppUser.getByUsernames",
        query = "SELECT u FROM AppUser u WHERE lower(u.username) IN :usernames"
)
@NamedQuery(
        name = "AppUser.searchByNickname",
        query = "SELECT u FROM AppUser u " +
                "WHERE lower(u.username) LIKE :query OR lower(coalesce(u.nickname, '')) LIKE :query " +
                "ORDER BY u.username"
)
public class AppUser implements Serializable {
    @Id
    @GeneratedValue
    private int ident;

    @Column(nullable = false, unique = true, length = 24)
    private String username;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 60)
    private String password;

    @Column(length = 32)
    private String nickname;

    @Column(length = 500)
    private String bio;

    @Column(name = "avatar_value", length = 200000)
    private String avatar;

    @Column(name = "board_theme", length = 32)
    private String boardTheme;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_role", length = 20)
    private UserRole role = UserRole.PLAYER;

    @Transient
    private String confirmPassword;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "created_at", nullable = false)
    private Date createdAt;

    public AppUser() {
    }

    public AppUser(String username, String email, String password, Date createdAt) {
        this.username = username;
        this.email = email;
        this.password = password;
        this.createdAt = createdAt;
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getConfirmPassword() {
        return confirmPassword;
    }

    public void setConfirmPassword(String confirmPassword) {
        this.confirmPassword = confirmPassword;
    }

    public Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }

    public String getNickname() {
        return nickname;
    }

    public void setNickname(String nickname) {
        this.nickname = nickname;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }

    public String getBoardTheme() {
        return boardTheme;
    }

    public void setBoardTheme(String boardTheme) {
        this.boardTheme = boardTheme;
    }

    public UserRole getRole() {
        return role;
    }

    public void setRole(UserRole role) {
        this.role = role;
    }
}
