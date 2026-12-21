package ch08;

abstract class Figure {
    Turtle turtle;
    String color;
    public int x1, y1, x2, y2;
    abstract public void DrawLine();
}

class Line extends Figure {
    public Line(String color, int x1, int y1, int x2, int y2) {
        this.turtle = new Turtle();
        this.color = color;
        this.x1 = x1;
        this.y1 = y1;
        this.x2 = x2;
        this.y2 = y2;

        this.turtle.penColor(color);
        this.turtle.fillColor(color);
        this.turtle.outlineColor(color);
    }

    @Override
    public void DrawLine() {
        turtle.up();
        turtle.setPosition(x1, y1);
        turtle.down();
        turtle.setPosition(x2, y2);
    }
}

class Rectangle extends Figure {
    public Rectangle(String color, int x1, int y1, int x2, int y2) {
        this.turtle = new Turtle();
        this.color = color;
        this.x1 = x1;
        this.y1 = y1;
        this.x2 = x2;
        this.y2 = y2;

        this.turtle.penColor(color);
        this.turtle.fillColor(color);
        this.turtle.outlineColor(color);
    }

    @Override
    public void DrawLine() {
        turtle.up();
        turtle.setPosition(x1, y1);
        turtle.down();
        turtle.setPosition(x1, y2);
        turtle.setPosition(x2, y2);
        turtle.setPosition(x2, y1);
        turtle.setPosition(x1, y1);
    }
}

public class Practice08_11 {
    public static void main(String[] args) {
        Figure figure;
        String[] colorStr = {"red", "green", "blue", "black", "magenta", "orange", "gray"};

        while (true) {
            int colorNum = (int) (Math.random() * colorStr.length);
            String color = colorStr[colorNum];

            int x1 = (int) (Math.random() * 500 - 250);
            int y1 = (int) (Math.random() * 500 - 250);
            int x2 = (int) (Math.random() * 500 - 250);
            int y2 = (int) (Math.random() * 500 - 250);

            if (Math.random() < 0.5) {
                figure = new Line(color, x1, y1, x2, y2);
                figure.DrawLine();
            } else {
                figure = new Rectangle(color, x1, y1, x2, y2);
                figure.DrawLine();
            }
        }
    }
}
