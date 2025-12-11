import { Monster } from "../models/Monster";
import { Item } from "../models/Character";

const sword: Item = { id: 's1', name: 'Espada Fraca', type: 'weapon', effect: 5 };
const potion: Item = { id: 'p1', name: 'Poção HP', type: 'potion', effect: 20 };

export const monsters: Monster[] = [
  {
    id: 'm1',
    name: 'Slime Verde',
    hp: 30,
    position: { x: 5 * 32, y: 5 * 32 },
    level: 1,
    expDrop: 10,
    loot: [potion],
    alive: true
  },
  {
    id: 'm2',
    name: 'Goblin',
    hp: 50,
    position: { x: 12 * 32, y: 8 * 32 },
    level: 2,
    expDrop: 20,
    loot: [sword, potion],
    alive: true
  }
];