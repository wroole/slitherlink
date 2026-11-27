package sk.tuke.gamestudio.game.slitherlink;

public class Edge {
    private EdgeState state;
    public Edge() {
        this.state = EdgeState.EMPTY;
    }

    public EdgeState getState() {
        return state;
    }

    public void toggle() {
        switch (state) {
            case EMPTY:
                state = EdgeState.LINE;
                break;
            case LINE:
                state = EdgeState.BLOCKED;
                break;
            case BLOCKED:
                state = EdgeState.EMPTY;
                break;
        }
    }
}
