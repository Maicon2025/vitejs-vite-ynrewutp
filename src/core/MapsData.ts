import { GameMap } from "../models/Map";
import { portals } from "./PortalsData"; // Assumindo que PortalsData exporta 'portals'
import { npcs } from "./NPCsData";       // Assumindo que NPCsData exporta 'npcs'
import { monsters } from "./MonstersData"; // Assumindo que MonstersData exporta 'monsters'

// --- Definições de Mapa (GameMap) ---

// 1. Definição do Mapa Inicial (completa)
export const mapaInicial: GameMap = {
    id: "mapaInicial",
    name: "Campo de Treinamento",
    background: "/maps/mapa1.png",
    monsters: ["slime", "goblin"],
    width: 20, // Dados da segunda imagem
    height: 15, // Dados da segunda imagem
    // Cria um array de 15 linhas, onde cada linha é um array de 20 posições preenchidas com 0 (talvez para indicar tipo de tile)
    tiles: Array.from({ length: 15 }, () => Array(20).fill(0)), // Dados da segunda imagem
    portals: [portals[0]],
    npcs: [npcs[0]],
    monsters: [monsters[0]],
    exits: {
        right: "cidade1",
    },
};

// 2. Definição da Cidade 1 (completa)
export const cidade1: GameMap = {
    id: "cidade1",
    name: "Cidade Inicial",
    background: "/maps/cidade1.png",
    monsters: ["slime"],
    width: 25, // Dados da segunda imagem
    height: 20, // Dados da segunda imagem
    // Cria um array de 20 linhas, onde cada linha é um array de 25 posições preenchidas com 2
    tiles: Array.from({ length: 20 }, () => Array(25).fill(2)), // Dados da segunda imagem
    portals: [portals[1]],
    npcs: [npcs[1]],
    monsters: [monsters[1]],
    exits: {
        left: "mapaInicial",
        right: "portal", // Assumindo que a saída 'right' da cidade1 leva ao portal
    },
};

// 3. Definição do Portal
export const portal: GameMap = {
    id: "portal",
    name: "Portal Mágico",
    background: "/maps/portal.png",
    monsters: [],
    // As propriedades width, height, tiles, portals, npcs e monsters foram omitidas aqui,
    // pois não estavam na sua definição original, mas são exigidas pelo GameMap.
    // Se o GameMap exigir, você deve adicioná-las. Exemplo:
    // width: 10,
    // height: 10,
    // tiles: [],
    // portals: [],
    // npcs: [],
    // monsters: [],
    exits: {
        left: "cidade1"
    },
};

// --- Exportação Agrupada (Opcional, mas útil) ---
// Você pode exportar um objeto que contém todos os mapas para fácil acesso.
export const allMaps = {
    mapaInicial,
    cidade1,
    portal,
};
