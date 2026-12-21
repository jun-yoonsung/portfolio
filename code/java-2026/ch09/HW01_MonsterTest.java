package ch09;

// 문제 1: 두 Monster 객체가 임의의 공격을 주고받는 프로그램

class Monster {
    private String name;
    private int hp;
    private static int maxHp = 30;
    public Monster(String s) {
        this.name = s;
        this.hp = maxHp;
    }

    public void attack(Monster enemy) {
        int damage = (int)(Math.random() * 10) + 1;  // 1~10 랜덤
        enemy.hp -= damage;
        if (enemy.hp < 0) enemy.hp = 0;
        System.out.println("[" + this.name + "]의 공격 -> [" + enemy.name + "]의 체력: " + enemy.hp + "/" + maxHp);
    }

    public static void battle(Monster a, Monster b) {
        while (a.hp > 0 && b.hp > 0) {
            Monster attacker  = (Math.random() < 0.5) ? a : b;
            Monster defender = (attacker == a) ? b : a;
            attacker.attack(defender);
        }
    }
}

public class HW01_MonsterTest {
    public static void main(String[] args) {
        Monster orc      = new Monster("오크");
        Monster skeleton = new Monster("해골");
        Monster.battle(orc, skeleton);
    }
}
