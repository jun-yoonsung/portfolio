package ch08.Chap08_Project;

class dance {
    static double x = 0.0;
    static double y = 0.0;
    static String arm = "차렷";
    static String leg = "차렷";
}

class song {
    static int vol = 20;
    static String title = "아기공룡 둘리";
}

class dooly extends dance {
    String color;
    double xpos = 0.0;
    double ypos = 0.0;
    String armpos = dance.arm;
    String legpos = dance.leg;
    int volume = song.vol;
    String songtitle = song.title;

    dooly(String color) {
        this.color = color;
    }

    void move(double x, double y, String arm, String leg) {
        xpos += x;
        ypos += y;
        armpos = arm;
        legpos = leg;
    }

    String sound(String s, int v) {
        int temp = volume;
        volume += v;
        songtitle = s;
        if (volume > temp) return "볼륨 업";
        else if (volume < temp) return "볼륨 다운";
        else return "볼륨 유지";
    }

    void base() {
        xpos = dance.x;
        ypos = dance.y;
        armpos = dance.arm;
        legpos = dance.leg;
        volume = song.vol;
        songtitle = song.title;
    }
}

public class pro08_02 {
    public static void main(String[] args) {
        dooly baby = new dooly("초록");
        System.out.println("새로 생성된 " + baby.color + "색의 아기공룡 둘리 ======");
        System.out.println("x 좌표 : " + dance.x);
        System.out.println("y 좌표 : " + dance.y);
        System.out.println("팔 위치 : " + dance.arm);
        System.out.println("다리 위치 : " + dance.leg);
        System.out.println("볼륨 : " + song.vol);
        System.out.println("노래 제목 : " + song.title);
        System.out.println("\n");

        baby.move(17.8, 31.9, "두팔 모두 위로", "앞뒤로 벌리기");
        System.out.println("조정 후의 " + baby.color + "색 아기공룡 둘리 ======");
        System.out.println("x 좌표 : " + baby.xpos);
        System.out.println("y 좌표 : " + baby.ypos);
        System.out.println("팔 위치 : " + baby.armpos);
        System.out.println("다리 위치 : " + baby.legpos);
        System.out.println("볼륨 : " + baby.sound("뽀롱뽀롱 뽀로로", 10) + " / " + baby.volume);
        System.out.println("노래 제목 : " + baby.songtitle);
        System.out.println("\n");

        baby.base();
        System.out.println("초기화 후의 " + baby.color + "색 아기공룡 둘리 ======");
        System.out.println("x 좌표 : " + baby.xpos);
        System.out.println("y 좌표 : " + baby.ypos);
        System.out.println("팔 위치 : " + baby.armpos);
        System.out.println("다리 위치 : " + baby.legpos);
        System.out.println("볼륨 : " + baby.volume);
        System.out.println("노래 제목 : " + baby.songtitle);
    }
}
