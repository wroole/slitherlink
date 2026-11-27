package sk.tuke.gamestudio.game.slitherlink;

import java.util.Random;
import java.util.Stack;

public class Board {
    private Cell[][] cells;
    private Edge[][] horizontalEdges;
    private Edge[][] verticalEdges;
    private int rows;
    private int cols;
    private static final int[][][] EASY_PUZZLES = {
            {
                    {-1, -1,  2,  3,  3},
                    { 3, -1, -1, -1, -1},
                    { 3,  0,  2,  1, -1},
                    { 3, -1, -1,  2, -1},
                    {-1,  1,  3, -1,  3}
            },
            {
                    {-1,  3,  3,  2,  0},
                    { 2, -1,  1,  2, -1},
                    { 3, -1, -1, -1, -1},
                    { 2, -1,  1, -1, -1},
                    { 2, -1, -1, -1,  2}
            },
            {
                    { 3,  1, -1, -1, -1},
                    { 3, -1, -1,  3,  2},
                    {-1, -1, -1, -1,  0},
                    {-1,  1,  2,  2,  2},
                    { 3, -1,  3, -1, -1}
            },
            {
                    { 2, -1,  2,  2, -1},
                    { 2, -1,  2,  2, -1},
                    { 2, -1,  3,  0, -1},
                    { 2,  2, -1,  2,  3},
                    { 2, -1, -1, -1, -1}
            },
            {
                    {-1,  3,  3,  3, -1},
                    { 2,  2,  0,  2,  1},
                    {-1,  3, -1, -1, -1},
                    { 2,  2,  1, -1, -1},
                    {-1, -1,  3, -1,  3}
            }
    };
    private static final int[][][] MEDIUM_PUZZLES = {
            {
                    {-1, -1,  3,  3,  2,  2, -1},
                    { 2, -1,  2, -1,  3,  2,  3},
                    {-1,  3,  2, -1, -1,  0,  3},
                    {-1,  2,  1,  2, -1, -1,  3},
                    {-1,  3,  2,  2,  2, -1, -1},
                    { 1, -1, -1, -1, -1, -1, -1},
                    {-1, -1, -1,  1,  2,  2, -1}
            }
    };
    private static final int[][][] HARD_PUZZLES = {
            {
                    {-1, -1,  2, -1,  1,  2, -1, -1,  2,  3},
                    { 2, -1, -1,  3,  2, -1, -1, -1, -1,  2},
                    {-1, -1, -1,  2,  1, -1, -1, -1,  1,  1},
                    { 1,  2, -1,  2,  1, -1,  1,  1, -1,  2},
                    {-1,  2, -1, -1,  1, -1, -1,  2, -1,  2},
                    {-1,  3,  2,  2,  3, -1,  2,  0,  2,  2},
                    {-1, -1, -1, -1,  2,  2, -1,  3,  3,  3},
                    {-1, -1,  2, -1, -1,  3,  1, -1, -1,  2},
                    {-1,  2, -1,  2,  3,  2,  2,  2, -1,  2},
                    { 2,  1,  2,  1, -1, -1, -1, -1,  3,  3}
            }
    };

    public Board(int row, int col) {
        this.rows = row;
        this.cols = col;
        generateBoard();
    }

    public Board(int[][] puzzle) {
        if (puzzle == null || puzzle.length == 0 || puzzle[0].length == 0) {
            throw new IllegalArgumentException("Puzzle data is required");
        }
        this.rows = puzzle.length;
        this.cols = puzzle[0].length;
        generateBoard();
        loadPuzzle(puzzle);
    }

    private void generateBoard(){
        cells = new Cell[rows][cols];
        for(int r = 0; r< rows; r++){
            for(int c = 0; c< cols; c++){
                cells[r][c] = new Cell(-1);
            }
        }
        horizontalEdges = new Edge[rows +1][cols];
        for(int r = 0; r< rows +1; r++){
            for(int c = 0; c< cols; c++){
                horizontalEdges[r][c] = new Edge();
            }
        }
        verticalEdges = new Edge[rows][cols +1];
        for(int r = 0; r< rows; r++){
            for(int c = 0; c< cols +1; c++){
                verticalEdges[r][c] = new Edge();
            }
        }

    }

    public void fillBoard() {
        Random random = new Random();
        int[][] puzzle;
        clearCells();
        if(rows == 3 && cols == 3){
            cells[0][0].setValue(4);
            return;
        }
        else if (rows == 5 && cols == 5) {
            puzzle = selectRandomPuzzleVariant(EASY_PUZZLES, random);
        } else if (rows == 7 && cols == 7) {
            puzzle = selectRandomPuzzleVariant(MEDIUM_PUZZLES, random);
        } else if (rows == 10 && cols == 10) {
            puzzle = selectRandomPuzzleVariant(HARD_PUZZLES, random);
        } else {
            puzzle = selectRandomPuzzleVariant(EASY_PUZZLES, random);
        }
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (r < puzzle.length && c < puzzle[r].length) {
                    cells[r][c].setValue(puzzle[r][c]);
                }
            }
        }
    }

    public void loadPuzzle(int[][] puzzle) {
        if (puzzle == null || puzzle.length != rows || puzzle[0].length != cols) {
            throw new IllegalArgumentException("Puzzle dimensions do not match board size");
        }
        clearCells();
        for (int r = 0; r < rows; r++) {
            if (puzzle[r].length != cols) {
                throw new IllegalArgumentException("Puzzle row width does not match board size");
            }
            for (int c = 0; c < cols; c++) {
                cells[r][c].setValue(puzzle[r][c]);
            }
        }
    }

    private int[][] selectRandomPuzzleVariant(int[][][] puzzles, Random random) {
        int[][] basePuzzle = puzzles[random.nextInt(puzzles.length)];
        int quarterTurns = random.nextInt(4);
        return rotatePuzzle(basePuzzle, quarterTurns);
    }

    static int[][] rotatePuzzle(int[][] puzzle, int quarterTurns) {
        int[][] rotatedPuzzle = copyPuzzle(puzzle);
        int normalizedTurns = Math.floorMod(quarterTurns, 4);

        for (int turn = 0; turn < normalizedTurns; turn++) {
            rotatedPuzzle = rotateClockwise(rotatedPuzzle);
        }

        return rotatedPuzzle;
    }

    private static int[][] rotateClockwise(int[][] puzzle) {
        int rowCount = puzzle.length;
        int colCount = puzzle[0].length;
        int[][] rotated = new int[colCount][rowCount];

        for (int r = 0; r < rowCount; r++) {
            for (int c = 0; c < colCount; c++) {
                rotated[c][rowCount - 1 - r] = puzzle[r][c];
            }
        }

        return rotated;
    }

    private static int[][] copyPuzzle(int[][] puzzle) {
        int[][] copiedPuzzle = new int[puzzle.length][];

        for (int r = 0; r < puzzle.length; r++) {
            copiedPuzzle[r] = puzzle[r].clone();
        }

        return copiedPuzzle;
    }

    private void clearCells() {
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                cells[r][c].setValue(-1);
            }
        }
    }

    public boolean checkLoop() {
        int totalEdges = 0;
        for (int r = 0; r <= rows; r++)
            for (int c = 0; c < cols; c++)
                if (horizontalEdges[r][c].getState() == EdgeState.LINE) totalEdges++;
        for (int r = 0; r < rows; r++)
            for (int c = 0; c <= cols; c++)
                if (verticalEdges[r][c].getState() == EdgeState.LINE) totalEdges++;
        if (totalEdges < 4) return false;
        boolean[][] visitedNodes = new boolean[rows + 1][cols + 1];
        Stack<int[]> stack = new Stack<>();
        outer:
        for (int r = 0; r <= rows; r++) {
            for (int c = 0; c <= cols; c++) {
                if (hasActiveEdge(r, c)) {
                    stack.push(new int[]{r, c});
                    break outer;
                }
            }
        }
        int visitedWithEdge = 0;
        while (!stack.isEmpty()) {
            int[] node = stack.pop();
            int r = node[0], c = node[1];
            if (visitedNodes[r][c]) continue;
            visitedNodes[r][c] = true;
            visitedWithEdge++;
            if (c > 0 && horizontalEdges[r][c-1].getState() == EdgeState.LINE)
                if (!visitedNodes[r][c-1]) stack.push(new int[]{r, c-1});
            if (c < cols && horizontalEdges[r][c].getState() == EdgeState.LINE)
                if (!visitedNodes[r][c+1]) stack.push(new int[]{r, c+1});
            if (r > 0 && verticalEdges[r-1][c].getState() == EdgeState.LINE)
                if (!visitedNodes[r-1][c]) stack.push(new int[]{r-1, c});
            if (r < rows && verticalEdges[r][c].getState() == EdgeState.LINE)
                if (!visitedNodes[r+1][c]) stack.push(new int[]{r+1, c});
        }
        int totalNodesWithEdge = 0;
        for (int r = 0; r <= rows; r++)
            for (int c = 0; c <= cols; c++)
                if (hasActiveEdge(r, c)) totalNodesWithEdge++;
        return visitedWithEdge == totalNodesWithEdge;
    }

    private boolean hasActiveEdge(int r, int c) {
        if (c > 0 && horizontalEdges[r][c-1].getState() == EdgeState.LINE) return true;
        if (c < cols && horizontalEdges[r][c].getState() == EdgeState.LINE) return true;
        if (r > 0 && verticalEdges[r-1][c].getState() == EdgeState.LINE) return true;
        if (r < rows && verticalEdges[r][c].getState() == EdgeState.LINE) return true;
        return false;
    }

    public boolean checkVertices() {
        for (int r = 0; r <= rows; r++) {
            for (int c = 0; c <= cols; c++) {
                int count = 0;
                // ліво
                if (c > 0 && horizontalEdges[r][c-1].getState() == EdgeState.LINE)
                    count++;
                // право
                if (r <= rows && c < cols && horizontalEdges[r][c].getState() == EdgeState.LINE)
                    count++;
                // верх
                if (r > 0 && verticalEdges[r-1][c].getState() == EdgeState.LINE)
                    count++;
                // низ
                if (c <= cols && r < rows && verticalEdges[r][c].getState() == EdgeState.LINE)
                    count++;
                if (count != 0 && count != 2) return false;
            }
        }
        return true;
    }

    public boolean allCellSatisfied(){
        for(int r = 0; r< rows; r++){
            for(int c = 0; c< cols; c++){
                int value = cells[r][c].getValue();
                if(value == -1) continue;
                int activate = countActiveEdges(r,c);
                if(activate != value) return false;
            }
        }
        return true;
    }

    private int countActiveEdges(int r, int c) {
        int count = 0;
        if(horizontalEdges[r][c].getState() == EdgeState.LINE) count++;
        if(horizontalEdges[r+1][c].getState() == EdgeState.LINE) count++;
        if(verticalEdges[r][c].getState() == EdgeState.LINE) count++;
        if(verticalEdges[r][c+1].getState() == EdgeState.LINE) count++;
        return count;
    }

    public boolean checkBoard(){
        return allCellSatisfied() && checkLoop() && checkVertices();
    }

    public void toggleEdge(int row, int col, boolean horizontal){
        if(horizontal){
            horizontalEdges[row][col].toggle();
        }
        else{
            verticalEdges[row][col].toggle();
        }
    }

    public int getRows() {
        return rows;
    }
    public int getCols() {
        return cols;
    }
    public int getCellValue(int r, int c) {
        return cells[r][c].getValue();
    }
    public EdgeState getHorizontalEdgeState(int r, int c) {
        return horizontalEdges[r][c].getState();
    }
    public EdgeState getVerticalEdgeState(int r, int c) {
        return verticalEdges[r][c].getState();
    }
    public void setCellValue(int r, int c, int value) {
        cells[r][c].setValue(value);
    }

}
