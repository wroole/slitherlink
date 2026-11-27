package sk.tuke.gamestudio.game.slitherlink;

public class Slitherlink {
    public static void main(String[] args){
        Game game = new Game(5, 5);
        ConsoleUI ui = new ConsoleUI(game);
        ui.play();
    }
}
