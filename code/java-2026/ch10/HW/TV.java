package ch10.HW;

public class TV extends RemoteControl{
    public TV(int roomNumber) {
        super(roomNumber);
    }

    @Override
    public int control(int channel, String signal) {
        if (signal.equals("+")) {
            if (channel < 100) channel++;
        } else if (signal.equals("-")) {
            if (channel > 0) channel--;
        }
        return channel;
    }

    @Override
    public int control(int channel, String signal, String direction) {
        return channel;
    }
}
