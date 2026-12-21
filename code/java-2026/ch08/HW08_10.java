//1. (a) 속성 (b) 메서드

//2. 클래스

//3. (a) 클래스 (b) 필드 (c) 메서드

//4. (a) Obj.Fd (b) Obj.Msd()

//5. (a) 생성자 (b) 특수 메서드

//6. (a) null (b) 3번 (c) 오른쪽 (d) 3번 (e) 매개변수 (f) this (g) 1번 (h) 필드 (i) 강아지

//7. (a) 접근 제어자 (b) private (c) public (d) getter/setter 메서드


package ch08;


class Cube {
    double length;

    Cube(double length) {
        this.length = length;
    }

    double getVolume() {
        return length * length * length;
    }

    double getSurfaceArea() {
        return 6 * length * length;
    }
}

public class HW08_10 {
    public static void main(String[] args) {
        double length = 5;
        Cube cube = new Cube(length);

        System.out.printf("한변의 길이: %.0f\n", length);
        System.out.printf("정육면체의 부피: %.2f\n", cube.getVolume());
        System.out.printf("정육면체의 겉넓이: %.2f\n", cube.getSurfaceArea());
    }
}
