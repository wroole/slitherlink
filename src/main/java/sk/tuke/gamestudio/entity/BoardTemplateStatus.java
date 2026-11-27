package sk.tuke.gamestudio.entity;

public enum BoardTemplateStatus {
    DRAFT,
    SOLVING,
    SUBMITTED,
    APPROVED,
    REJECTED;

    public boolean isEditable() {
        return this != SUBMITTED;
    }
}
