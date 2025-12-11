import { Position } from './Character';
import { Item } from './Character';

export interface Monster {
  id: string;
  name: string;
  hp: number;
  position: Position;
  level: number;
  expDrop: number;
  loot: Item[];
  alive: boolean;
}