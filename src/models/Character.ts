import { Mount } from "./Mount";

export interface InventoryItem {
  id: string;
  name: string;
  icon: string;
  quantity: number;
}

export class Character {
  name: string;
  x: number = 5;
  y: number = 5;
  speed: number = 2;
  level: number = 1;
  exp: number = 0;
  expToNext: number = 100;

  hp: number = 100;
  maxHp: number = 100;
  mp: number = 50;
  maxMp: number = 50;

  inventory: InventoryItem[] = [];

  // Montaria (ex: cavalo, moto, etc)
  mount?: Mount;

  constructor(name: string) {
    this.name = name;
  }

  move(dx: number, dy: number) {
    this.x += dx;
    this.y += dy;

    // Se estiver montado, fica mais rápido
    if (this.mount) {
      this.x += dx * (this.mount.speedBoost - 1);
      this.y += dy * (this.mount.speedBoost - 1);
    }
  }

  gainExp(amount: number) {
    this.exp += amount;

    if (this.exp >= this.expToNext) {
      this.levelUp();
    }
  }

  levelUp() {
    this.level++;
    this.exp = 0;
    this.expToNext = Math.floor(this.expToNext * 1.4);
    this.maxHp += 20;
    this.maxMp += 10;
    this.hp = this.maxHp;
    this.mp = this.maxMp;
  }

  addItem(item: InventoryItem) {
    const exists = this.inventory.find(i => i.id === item.id);
    if (exists) {
      exists.quantity += item.quantity;
    } else {
      this.inventory.push(item);
    }
  }
}