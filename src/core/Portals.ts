import { Character } from "../models/Character";

export interface Portal {
  x: number;
  y: number;
  targetMap: string;
  targetX: number;
  targetY: number;
}

export const portals: Portal[] = [
  { x: 10, y: 0, targetMap: 'city', targetX: 5, targetY: 5 },
];

export const checkPortal = (player: Character) => {
  const portal = portals.find(p => p.x === Math.floor(player.position.x / 32) && p.y === Math.floor(player.position.y / 32));
  if (portal) {
    console.log(`Player entrou no portal para ${portal.targetMap}`);
    player.position.x = portal.targetX * 32;
    player.position.y = portal.targetY * 32;
  }
};