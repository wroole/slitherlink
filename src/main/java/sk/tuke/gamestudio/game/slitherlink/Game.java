package sk.tuke.gamestudio.game.slitherlink;

public class Game {
    private Board board;
    private GameState state;
    public Game(int rows, int cols){
        board = new Board(rows, cols);
        board.fillBoard();
        state = GameState.PLAYING;
    }

    public Game(int[][] puzzle) {
        board = new Board(puzzle);
        state = GameState.PLAYING;
    }

    public void start() {
        state = GameState.PLAYING;
    }
    public GameState getState() {
        return state;
    }
    public Board getBoard() {
        return board;
    }
    public void checkWin() {
        if (board.checkBoard()) {
            state = GameState.SOLVED;
        }
    }
    public void makeMove(int row, int col, boolean horizontal) {
        board.toggleEdge(row, col, horizontal);
        checkWin();
    }
}
