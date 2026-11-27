package sk.tuke.gamestudio.game.slitherlink;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class BoardTest {

    @Test
    public void testBoardInitialization() {
        Board board = new Board(5,5);
        assertEquals(5, board.getRows());
        assertEquals(5, board.getCols());
    }

    @Test
    public void testSimpleLoop() {
        Board board = new Board(1,1);
        board.toggleEdge(0,0,true);
        board.toggleEdge(1,0,true);
        board.toggleEdge(0,0,false);
        board.toggleEdge(0,1,false);
        assertTrue(board.checkLoop());
    }

    @Test
    public void testBrokenLoop() {
        Board board = new Board(2,2);
        board.toggleEdge(0,0,true);
        board.toggleEdge(0,0,false);
        assertFalse(board.checkLoop());
    }

    @Test
    public void testAllCellSatisfiedTrue() {
        Board board = new Board(1,1);
        board.setCellValue(0,0,2);
        board.toggleEdge(0,0,true);
        board.toggleEdge(0,0,false);
        assertTrue(board.allCellSatisfied());
    }

    @Test
    public void testAllCellSatisfiedFalse() {
        Board board = new Board(1,1);
        board.setCellValue(0,0,3);
        board.toggleEdge(0,0,true);
        board.toggleEdge(0,0,false);
        assertFalse(board.allCellSatisfied());
    }

    @Test
    public void testVerticles() {
        Board board = new Board(1,1);
        board.toggleEdge(0,0,true);
        board.toggleEdge(1,0,true);
        board.toggleEdge(0,0,false);
        board.toggleEdge(0,1,false);
        assertTrue(board.checkVertices());
    }
    @Test
    public void testWinGame() {
        Board board = new Board(2,2);
        board.setCellValue(0,0,2);
        board.toggleEdge(0,0,true);
        board.toggleEdge(0,1,true);
        board.toggleEdge(2,0,true);
        board.toggleEdge(2,1,true);
        board.toggleEdge(0,0,false);
        board.toggleEdge(0,2,false);
        board.toggleEdge(1,0,false);
        board.toggleEdge(1,2,false);
        assertTrue(board.checkBoard());
    }
}

