import { Tile } from './Tile';

export interface GameMap {
  width: number;   // largura em tiles
  height: number;  // altura em tiles
  tiles: Tile[][]; // matriz de tiles
}