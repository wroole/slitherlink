package sk.tuke.gamestudio.game.slitherlink;

import org.springframework.beans.factory.annotation.Autowired;
import sk.tuke.gamestudio.entity.Comment;
import sk.tuke.gamestudio.entity.Rating;
import sk.tuke.gamestudio.entity.Score;
import sk.tuke.gamestudio.service.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Date;
import java.util.Scanner;

public class ConsoleUI {

    private Game game;
    private Scanner scanner = new Scanner(System.in);
    @Autowired
    private ScoreService scoreService;
    @Autowired
    private CommentService commentService;
    @Autowired
    private RatingService ratingService;
    private String playerName;
    private long startTime;
    private int movesCount = 0;

    public ConsoleUI(Game game) {
        this.game = game;
    }

    public void play() {
        System.out.print("Enter your name: ");
        playerName = scanner.nextLine();
        game.start();
        startTime = System.currentTimeMillis();
        while (game.getState() == GameState.PLAYING) {
            show();
            String input = readLine();
            if (input.equalsIgnoreCase("quit")) {
                System.out.println("Game ended.");
                return;
            }
            movesCount++;
            handleInput(input);
        }
        show();
        System.out.println("YOU WIN!");
        long endTime = System.currentTimeMillis();
        long timeSeconds = (endTime - startTime) / 1000;
        int score = Math.max(100, (int) (100 - movesCount) * 10 + (600 - (int) timeSeconds));
        System.out.println("Time: " + timeSeconds + " sec");
        System.out.println("Moves: " + movesCount);
        System.out.println("Score: " + score);
        scoreService.addScore(
                new Score("slitherlink", playerName, score, new Date())
        );
        System.out.print("Write a comment: ");
        String commentText = scanner.nextLine();
        commentService.addComment(
                new Comment("slitherlink", playerName, commentText, new Date())
        );
        int rating = 0;
        while (rating < 1 || rating > 5) {
            System.out.print("Rate the game (1-5): ");
            try {
                rating = Integer.parseInt(scanner.nextLine().trim());
                if (rating < 1 || rating > 5)
                    System.out.println("Please enter a number between 1 and 5.");
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Enter a number 1-5.");
            }
        }
        ratingService.setRating(
                new Rating("slitherlink", playerName, rating, new Date())
        );
        System.out.println("\nTOP SCORES:");
        for (Score s : scoreService.getTopScores("slitherlink")) {
            System.out.println(s.getPlayer() + " " + s.getPoints());
        }
        System.out.println("\nCOMMENTS:");
        for (Comment c : commentService.getComments("slitherlink")) {
            System.out.println(c.getPlayer() + ": " + c.getComment() + "   " + c.getCommentedOn());
        }
        System.out.println("\nAverage rating: " +
                ratingService.getAverageRating("slitherlink"));
        System.out.println("Current date: " + LocalDate.now());
        System.out.println("Current time: " + LocalTime.now());
    }

    public void show() {
        Board b = game.getBoard();
        int R = b.getRows(), C = b.getCols();
        System.out.print("     ");
        for (int c = 1; c <= C + 1; c++) {
            System.out.printf("c%-3d", c);
        }
        System.out.println();
        for(int r = 0; r < R; r++) {
            System.out.printf("r%-3d ·", r + 1);
            for(int c=0; c<C; c++){
                if(b.getHorizontalEdgeState(r,c)==EdgeState.LINE){
                    System.out.print("---·");
                }
                else if (b.getHorizontalEdgeState(r,c)==EdgeState.BLOCKED){
                    System.out.print(" X ·");
                }
                else{
                    System.out.print("   ·");
                }
            }
            System.out.println();
            System.out.print("     ");
            if(b.getVerticalEdgeState(r,0)==EdgeState.LINE){
                System.out.print("|");
            }
            else if (b.getVerticalEdgeState(r,0)==EdgeState.BLOCKED){
                System.out.print("X");
            }
            else{
                System.out.print(" ");
            }
            for(int c=0; c<C; c++){
                int v = b.getCellValue(r,c);
                System.out.print(v >= 0 ? " " + v + " " : "   ");
                if(b.getVerticalEdgeState(r,c+1)==EdgeState.LINE){
                    System.out.print("|");
                }
                else if (b.getVerticalEdgeState(r,c+1)==EdgeState.BLOCKED){
                    System.out.print("X");
                }
                else{
                    System.out.print(" ");
                }
            }
            System.out.println();
        }
        System.out.printf("r%-3d ·", R + 1);
        for(int c=0; c<C; c++){
            if(b.getHorizontalEdgeState(R,c)==EdgeState.LINE){
                System.out.print("---·");
            }
            else if (b.getHorizontalEdgeState(R,c)==EdgeState.BLOCKED){
                System.out.print(" X ·");
            }
            else{
                System.out.print("   ·");
            }
        }
        System.out.println();
    }


    private String readLine() {
        System.out.println("Enter: row col h/v(example 1 2 h or quit)");
        return scanner.nextLine();
    }

    private void handleInput(String input) {
        try{
            String[] parts = input.split(" ");
            int row = Integer.parseInt(parts[0]);
            int col = Integer.parseInt(parts[1]);
            boolean horizontal = parts[2].equals("h");
            game.makeMove(row, col, horizontal);
        }
        catch(Exception e){
            System.out.println("Invalid input");
        }
    }


}