package ch09;

// 문제 2: 영어 문장의 자음과 모음 개수를 출력하는 프로그램
// 모음은 A, E, I, O, U로 한정

public class HW02_Vowel{
    public static void main(String[] args) {
        String sentence = "Programming is fun! Right?";
        System.out.println(sentence);

        int vowelCount     = 0;
        int consonantCount = 0;

        String upper = sentence.toUpperCase();

        for (int i = 0; i < upper.length(); i++) {
            char ch = upper.charAt(i);

            if (ch >= 'A' && ch <= 'Z') {
                if (ch == 'A' || ch == 'E' || ch == 'I' || ch == 'O' || ch == 'U') {
                    vowelCount++;
                } else {
                    consonantCount++;
                }
            }
        }

        System.out.println("=> 자음 " + consonantCount + "개, 모음 " + vowelCount + "개");
    }
}
