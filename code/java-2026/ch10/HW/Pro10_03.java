package ch10.HW;

import java.util.Scanner;
import java.util.Random;

public class Pro10_03 {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Random rand = new Random();

        int userWin = 0;
        int compWin = 0;

        while (userWin < 2 && compWin < 2) {
            System.out.print("Input Your Number : ");
            int userNum = sc.nextInt();

            int compNum = rand.nextInt(31); // 0 ~ 30

            System.out.println("your number : " + userNum);
            System.out.println("my number : " + compNum);

            if (userNum > compNum) {
                System.out.println("You Win");
                userWin++;
            } else if (userNum < compNum) {
                System.out.println("You Lose");
                compWin++;
            } else {
                System.out.println("Draw - Input Again");
            }
            System.out.println();
        }

        if (userWin == 2) {
            System.out.println("You Finally Win");
        } else {
            System.out.println("Computer Finally Win");
        }

        sc.close();
    }
}
