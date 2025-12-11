import { Portal } from "../models/Portal";

export const portals: Portal[] = [
  {
    id: "portal_mapa_inicial_para_cidade1",
    fromMap: "Mapa Inicial",
    toMap: "Cidade 1",
    x: 10,
    y: 0,
    targetX: 12,
    targetY: 24,
  },
  {
    id: "portal_cidade1_para_mapa_inicial",
    fromMap: "Cidade 1",
    toMap: "Mapa Inicial",
    x: 12,
    y: 25,
    targetX: 10,
    targetY: 1,
  }
];