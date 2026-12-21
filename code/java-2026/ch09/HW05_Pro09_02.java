package ch09;

// 문제 5: pro09_02 - 2차원 배열 arr를 메뉴로 조작하여 answer와 같아지면 종료
// 배열: Integer arr[][] = {{2,8,5},{1,7,4},{3,9,6}};
// 정답: Integer answer[][] = {{1,2,3},{4,5,6},{7,8,9}};
//
// 메뉴:
// 1: 행 오름차순  / 2: 행 내림차순  / 3: 행 반전
// 4: 행 순서 변경 / 5: 열 순서 변경 / 6: 치환 / 그 외: 종료

import java.util.Arrays;
import java.util.Scanner;
import java.util.Collections;

public class HW05_Pro09_02 {

    static void printArr(Integer[][] a) {
        for (Integer[] row : a) {
            for (Integer v : row) {
                System.out.print(v + "\t");
            }
            System.out.println();
        }
    }

    static boolean isEqual(Integer[][] arr, Integer[][] answer) {
        boolean c = true;
        for (int i = 0; i < arr.length; i++) {
            for (int j = 0; j < arr[i].length; j++) {
                if (arr[i][j].equals(answer[i][j]) && c) {
                    c = true;
                } else {
                    c = false;
                }
            }
        }
        return c;
    }

    static void printMenu() {
        System.out.println("====================================================");
        System.out.println("1 : 행 오름차순 / 2 : 행 내림차순 / 3 : 행 반전");
        System.out.println("4 : 행 순서 변경 / 5 : 열 순서 변경 / 6 : 치환 / 그 외 :  종료");
        System.out.println("====================================================");
    }

    public static void main(String[] args) {
        Integer arr[][]    = {{2, 8, 5}, {1, 7, 4}, {3, 9, 6}};
        Integer answer[][] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};

        Scanner s = new Scanner(System.in);

        while (true) {
            if (isEqual(arr, answer)) {
                System.out.println("성공 & 종료");
                break;
            }

            printArr(arr);

            printMenu();

            System.out.print("명령 : ");
            int choice = s.nextInt();

            if (choice == 1) {
                System.out.print("행 번호 : ");
                int i = s.nextInt();
                Arrays.sort(arr[i]);

            } else if (choice == 2) {
                System.out.print("행 번호 : ");
                int i = s.nextInt();
                Arrays.sort(arr[i], Collections.reverseOrder());

            } else if (choice == 3) {
                System.out.print("행 번호 : ");
                int i = s.nextInt();
                int len = arr[i].length;
                for (int k = 0; k < len / 2; k++) {
                    Integer temp = arr[i][k];
                    arr[i][k]         = arr[i][len - 1 - k];
                    arr[i][len-1-k]   = temp;
                }

            } else if (choice == 4) {
                System.out.print("a = ");
                int a = s.nextInt();
                System.out.print("b = ");
                int b = s.nextInt();
                System.out.println("a행과 b행 교환====");
                System.out.println("a = " + a);
                System.out.println("b = " + b);
                Integer[] temp = arr[a];
                arr[a]         = arr[b];
                arr[b]         = temp;

            } else if (choice == 5) {
                System.out.print("a = ");
                int a = s.nextInt();
                System.out.print("b = ");
                int b = s.nextInt();
                for (int i = 0; i < arr.length; i++) {
                    Integer temp = arr[i][a];
                    arr[i][a]    = arr[i][b];
                    arr[i][b]    = temp;
                }

            } else if (choice == 6) {
                int rows = arr.length;
                int cols = arr[0].length;
                Integer[][] temp = new Integer[cols][rows];
                for (int i = 0; i < rows; i++) {
                    for (int j = 0; j < cols; j++) {
                        temp[j][i] = arr[i][j];
                    }
                }
                for (int i = 0; i < rows; i++) {
                    for (int j = 0; j < cols; j++) {
                        arr[i][j] = temp[i][j];
                    }
                }

            } else {
                break;
            }
        }

        s.close();
    }
}
