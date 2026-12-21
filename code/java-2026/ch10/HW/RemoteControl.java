package ch10.HW;

public abstract class RemoteControl {

    protected int roomNumber;
    protected int channel;

    public RemoteControl(int roomNumber) {
        this.roomNumber = roomNumber;
        this.channel = 20;
    }

    public abstract int control(int channel, String signal);

    public abstract int control(int channel, String signal, String direction);

}
