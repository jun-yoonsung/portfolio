package ch08;

class AutoCar {
    String color;
    int speed = 0;

    void upSpeed(int value) {
        this.speed += value;
    }

    void downSpeed(int value) {
        this.speed -= value;
    }
}

class Sedan extends AutoCar {
    int seatNum;

    int getSeatNum() {
        return this.seatNum;
    }
}

class Truck extends AutoCar {
    int capacity;

    int getCapacity() {
        return this.capacity;
    }
}

public class Practice08_10 {
    public static void main(String[] args) {
        Sedan sedan1 = new Sedan();
        Truck truck1 = new Truck();

        sedan1.upSpeed(300);
        truck1.upSpeed(100);

        sedan1.seatNum = 5;
        truck1.capacity = 50;

        System.out.println("승용차 속도는 " + sedan1.speed + "km, 좌석 수는 " + sedan1.getSeatNum() + "개입니다.");
        System.out.println("트럭 속도는 " + truck1.speed + "km, 적재량은 " + truck1.getCapacity() + "톤입니다.");
    }
}
