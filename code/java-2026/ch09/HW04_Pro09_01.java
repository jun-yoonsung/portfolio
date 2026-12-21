package ch09;

// 문제 4: pro09_01 - 동적 배열로 성적 관리 프로그램
// (1) 17번 라인: 배열 arr의 이전 내용을 유지하면서 크기를 1 감소
// (2) 22번 라인: 배열 arr의 이전 내용을 유지하면서 크기를 1 증가
// (3) 29~31번 라인: 현재 배열에 입력된 모든 원소들을 출력
// (4) 1번 라인: import java.util.Arrays;
// (6) 평균 계산 출력 추가
// (7) 내림차순 정렬 배열 sort_arr 출력 추가
// (8) 동일 점수에 등수 처리 추가

import java.util.Arrays;
import java.util.Scanner;

public class HW04_Pro09_01 {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);

        Double arr[] = new Double[3];

        int i   = 0;
        int tmp = 1;

        while (true) {
            System.out.print(i + "번 입력 : ");
            double input = s.nextDouble();   // ← 먼저 읽고 검사
            if (input > 100 || input < 0) {
                // (1) 유효하지 않은 값은 배열에 넣지 않고 크기만 줄임
                arr = Arrays.copyOf(arr, i);  // ← arr.length-1 대신 i (실제 입력 수)
                break;
            } else {
                arr[i] = input;              // ← 검사 통과 후 저장
                i++;
                if (i >= tmp) {
                    // (2) 이전 내용 유지하며 크기 1 증가
                    arr = Arrays.copyOf(arr, arr.length + 1);
                    tmp = i + 1;             // ← 다음 증가 시점을 올바르게 갱신
                }
            }
        }

        System.out.println("입력된 성적(총" + arr.length + "개) ===========");

        // (3) 현재 배열의 모든 원소 출력
        for (int k = 0; k < arr.length; k++) {
            System.out.print(arr[k] + "\t");
        }
        System.out.println("\n============================");

        // (6) 평균 계산
        double sum = 0;
        for (Double d : arr) {
            sum += d;
        }
        double avg = sum / arr.length;
        System.out.println("평균 : " + avg);

        // (7) 내림차순 정렬 배열 sort_arr
        Double sort_arr[] = Arrays.copyOf(arr, arr.length);
        Arrays.sort(sort_arr, (a, b) -> Double.compare(b, a));
        System.out.println("내림차순 정렬 출력 ===========");
        for (int k = 0; k < sort_arr.length; k++) {
            System.out.print(sort_arr[k] + "\t");
        }
        System.out.println();

        // (8) 동일 점수 같은 등수 처리
        for (int k = 0; k < sort_arr.length; k++) {
            int r = 1;
            for (int j = 0; j < k; j++) {
                if (!sort_arr[j].equals(sort_arr[k])) {
                    r++;
                }
            }
            System.out.print(r + "\t");
        }
        System.out.println();

        System.out.print("\n");
        s.close();
    }
}
