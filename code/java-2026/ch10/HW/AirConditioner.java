package ch10.HW;

public class AirConditioner extends RemoteControl{
    private String direction;

    public AirConditioner(int roomNumber) {
        super(roomNumber);
        this.direction = "U";
    }

    @Override
    public int control(int channel, String signal) {
        return channel;
    }

    @Override
    public int control(int channel, String signal, String direction) {
        // 온도 조절
        if (signal.equals("+")) {
            if (channel < 35) channel++;
        } else if (signal.equals("-")) {
            if (channel > 15) channel--;
        }

        String d = direction.toLowerCase();
        if (d.equals("d")) {
            this.direction = "아래";
        } else if (d.equals("s")) {
            this.direction = "회전";
        } else {
            this.direction = "위";
        }

        return channel;
    }

    public String getDirection() {
        return direction;
    }
}
