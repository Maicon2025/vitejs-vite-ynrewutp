export interface Monster {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  expDrop: number;
  alive: boolean;
  sprite: string; // Caminho da imagem do monstro
}

// --- LISTA DE MONSTROS DO JOGO ---
export const MonstersData: Record<string, Monster> = {
  slime: {
    id: "slime",
    name: "Slime Verde",
    hp: 30,
    maxHp: 30,
    attack: 5,
    defense: 1,
    expDrop: 20,
    alive: true,
    sprite: "/monsters/slime.png",
  },

  goblin: {
    id: "goblin",
    name: "Goblin",
    hp: 50,
    maxHp: 50,
    attack: 8,
    defense: 3,
    expDrop: 40,
    alive: true,
    sprite: "/monsters/goblin.png",
  },

  morcego: {
    id: "morcego",
    name: "Morcego das Cavernas",
    hp: 25,
    maxHp: 25,
    attack: 4,
    defense: 1,
    expDrop: 15,
    alive: true,
    sprite: "/monsters/bat.png",
  }
};