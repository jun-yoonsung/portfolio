package ch09;

// 문제 3: pro08_01 - 반려동물 관리 프로그램
// 추상 클래스 Animal을 정의하고, companion 클래스가 이를 상속

import java.util.Scanner;
import java.util.Arrays;

abstract class Animal {
    public abstract int    walking();
    public abstract double eating();
}

class companion extends Animal {
    private String type;
    int    legs;
    String wings;
    double weight;
    int    week;

    static int chipCount  = 0;
    static int noChipCount = 0;
    static int count      = 0;

    public companion(String t) {
        this.type = t;
    }

    public void confirm() {
        System.out.println("종류 : "    + type);
        System.out.println("다리 수 : " + legs);
        System.out.println("날개 유무 : " + wings);
        System.out.println("몸무게 : "  + (double) weight);
        System.out.println("나이(주) : " + week);
    }

    public static String chip(char tmp) {
        if (tmp == 'Y' || tmp == 'y') {
            chipCount++;
            return "칩 인식(총 " + chipCount + "마리)";
        } else {
            noChipCount++;
            return "칩 미인식(총 " + noChipCount + "마리)";
        }
    }

    @Override
    public int walking() {
        if      (weight < 7)  return 1;
        else if (weight < 13) return 2;
        else                  return 3;
    }

    @Override
    public double eating() {
        if      (week < 10) return weight * 0.07;
        else if (week < 18) return weight * 0.05;
        else if (week < 26) return weight * 0.04;
        else                return weight * 0.03;
    }
}

public class HW03_Pro08_01 {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);

        String t;
        char   tmp;

        while (true) {
            System.out.println("순번 : " + ++companion.count);
            System.out.print("타입 : ");
            t = s.next();
            companion fam = new companion(t);

            System.out.print("다리 수 : ");
            fam.legs = s.nextInt();
            System.out.print("날개유무(Y / N) : ");
            tmp = s.next().charAt(0);
            if (tmp == 'Y' || tmp == 'y') {
                fam.wings = "유";
            } else {
                fam.wings = "무";
            }
            System.out.print("몸무게 : ");
            fam.weight = s.nextDouble();
            System.out.print("나이(주) : ");
            fam.week = s.nextInt();
            System.out.print("인식칩 유무(Y / N) : ");
            tmp = s.next().charAt(0);

            fam.confirm();
            System.out.println(companion.chip(tmp));

            System.out.println("적당 산책 시간 : " + fam.walking());
            System.out.println("적당 사료량 : "   + fam.eating());
            System.out.println("\n\n");

            System.out.print("추가 입력 ?(Y / N) : ");
            tmp = s.next().charAt(0);
            if (tmp == 'N' || tmp == 'n') {
                break;
            }
        }

        s.close();
    }
}
