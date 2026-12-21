package ch10.HW;

import java.util.Scanner;

public class Pro10_02 {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("입력받을 문자갯수 : ");
        int n = sc.nextInt();

        char[] chars = new char[n];

        for (int i = 0; i < n; i++) {
            System.out.print("문자 입력 : ");
            chars[i] = sc.next().charAt(0);
        }

        StringBuilder word = new StringBuilder();
        for (char c : chars) {
            word.append(c);
        }

        StringBuilder sentence = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sentence.append(" ");
            sentence.append(word);
        }

        System.out.println("입력한 문자 '" + word + "'로 만들어진 문장 \"" + sentence + " \"");
        sc.close();
    }
}
