package ch10.HW;

import java.util.Scanner;

public class Pro10_01 {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        int choice;
        int channel = 0;
        String signal;
        String direction = "U";
        int temperature = 15;
        int roomNumber = 101;

        System.out.print("방번호 입력 : ");
        roomNumber = sc.nextInt();

        System.out.print("선택(TV : 1 / 에어컨 : 2) : ");
        choice = sc.nextInt();

        if (choice == 1) {
            TV tv = new TV(roomNumber);
            channel = 0;

            while (true) {
                System.out.print("채널(+ / - / X : 종료) : ");
                signal = sc.next();

                if (signal.equalsIgnoreCase("x")) break;

                channel = tv.control(channel, signal);
                System.out.println(roomNumber + "호 현재 채널 : " + channel);
            }

        } else {
            AirConditioner ac = new AirConditioner(roomNumber);
            channel = temperature;

            System.out.println(roomNumber + "호 현재 온도 : " + channel + " / 바람 방향 : " + ac.getDirection());

            while (true) {
                System.out.print("온도(+ / - / X : 종료) : ");
                signal = sc.next();

                if (signal.equalsIgnoreCase("x")) break;

                System.out.print("방향(U : 위 / D : 아래 / S : 회전 / X : 종료) : ");
                direction = sc.next();

                if (direction.equalsIgnoreCase("x")) break;

                channel = ac.control(channel, signal, direction);

                String d = direction.toLowerCase();
                if (d.equals("d")) {
                    System.out.println("바람 방향 : 아래");
                } else if (d.equals("s")) {
                    System.out.println("바람 방향 : 회전");
                } else {
                    System.out.println("바람 방향 : 위");
                }

                System.out.println(roomNumber + "호 변경 온도 : " + channel);
            }
        }

        System.out.println("사용 종료");
        sc.close();
    }
}
