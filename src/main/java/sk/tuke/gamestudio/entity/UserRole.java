package sk.tuke.gamestudio.entity;

public enum UserRole {
    PLAYER,
    MODERATOR,
    OWNER;

    public boolean canModerateBoards() {
        return this == MODERATOR || this == OWNER;
    }
}
