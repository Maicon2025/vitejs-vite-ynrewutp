import React, { useEffect, useState } from 'react';
import * as PIXI from 'pixi.js';
import { Character } from '../models/Character';
import { GameMap } from '../models/Map';
import { mapaInicial, cidade1 } from '../core/MapsData';
import HUD from '../components/HUD';
import Inventory from '../components/Inventory';
import { monsters as allMonsters } from '../core/MonstersData';
import { npcs as allNPCs } from '../core/NPCsData';
import { portals as allPortals } from '../core/Portals';

const TILE_SIZE = 32;

const Game: React.FC = () => {
  const [player, setPlayer] = useState<Character>({
    id: 'p1',
    name: 'Heroi',
    position: { x: 5 * TILE_SIZE, y: 5 * TILE_SIZE },
    hp: 100,
    mp: 50,
    level: 1,
    exp: 0,
    inventory: [],
    skills: [{ id: 's1', name: 'Ataque Rápido', damage: 15, cooldown: 2000 }],
  });

  const [currentMap, setCurrentMap] = useState<GameMap>(mapaInicial);

  const [monsters, setMonsters] = useState([...allMonsters]);
  const [npcs, setNpcs] = useState([...allNPCs]);
  const [portals, setPortals] = useState([...allPortals]);

  const useItem = (itemId: string) => {
    setPlayer((prev) => {
      const item = prev.inventory.find((i) => i.id === itemId);
      if (!item) return prev;
      let newHp = prev.hp;
      if (item.type === 'potion') {
        newHp += item.effect || 0;
        if (newHp > 100) newHp = 100;
      }
      const newInventory = prev.inventory.filter((i) => i.id !== itemId);
      return { ...prev, hp: newHp, inventory: newInventory };
    });
  };

  useEffect(() => {
    const app = new PIXI.Application({ width: 640, height: 480, backgroundColor: 0x1099bb });
    document.getElementById('game-container')?.appendChild(app.view);

    const playerSprite = new PIXI.Graphics();
    playerSprite.beginFill(0xff0000);
    playerSprite.drawRect(0, 0, TILE_SIZE, TILE_SIZE);
    playerSprite.endFill();
    playerSprite.x = player.position.x;
    playerSprite.y = player.position.y;
    app.stage.addChild(playerSprite);

    // Sprites de monstros
    const monsterSprites: Record<string, PIXI.Graphics> = {};
    monsters.forEach((monster) => {
      const g = new PIXI.Graphics();
      g.beginFill(monster.name.includes('Slime') ? 0x00ff00 : 0x555555);
      g.drawRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.endFill();
      g.x = monster.position.x;
      g.y = monster.position.y;
      app.stage.addChild(g);
      monsterSprites[monster.id] = g;
    });

    // Sprites de NPCs
    const npcSprites: Record<string, PIXI.Graphics> = {};
    npcs.forEach((npc) => {
      const g = new PIXI.Graphics();
      g.beginFill(npc.type === 'shop' ? 0xff00ff : 0xffff00);
      g.drawRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.endFill();
      g.x = npc.position.x;
      g.y = npc.position.y;
      app.stage.addChild(g);
      npcSprites[npc.id] = g;
    });

    // Portais
    const portalSprites: Record<string, PIXI.Graphics> = {};
    portals.forEach((portal) => {
      const g = new PIXI.Graphics();
      g.beginFill(0x0000ff);
      g.drawRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.endFill();
      g.x = portal.x * TILE_SIZE;
      g.y = portal.y * TILE_SIZE;
      app.stage.addChild(g);
      portalSprites[portal.name] = g;
    });

    // Movimento simples com setInterval
    const keys: Record<string, boolean> = {};
    window.addEventListener('keydown', (e) => (keys[e.key] = true));
    window.addEventListener('keyup', (e) => (keys[e.key] = false));

    const gameLoop = () => {
      // Movimento do player
      let speed = 2;
      if (player.mount) speed = player.mount.speed || 2;
      if (keys['ArrowUp']) player.position.y -= speed;
      if (keys['ArrowDown']) player.position.y += speed;
      if (keys['ArrowLeft']) player.position.x -= speed;
      if (keys['ArrowRight']) player.position.x += speed;

      playerSprite.x = player.position.x;
      playerSprite.y = player.position.y;

      // Ataque monstros
      monsters.forEach((monster) => {
        if (!monster.alive) return;
        const dx = Math.abs(player.position.x - monster.position.x);
        const dy = Math.abs(player.position.y - monster.position.y);
        if (dx < TILE_SIZE && dy < TILE_SIZE && keys[' ']) {
          monster.hp -= player.skills[0].damage;

          if (monster.hp <= 0) {
            monster.alive = false;
            app.stage.removeChild(monsterSprites[monster.id]);
            setPlayer((prev) => ({ ...prev, exp: prev.exp + monster.expDrop }));

            // Drop simples
            monster.loot.forEach((item) => {
              setPlayer((prev) => ({ ...prev, inventory: [...prev.inventory, item] }));
            });
          }
        }
      });

      // Colisão com portais
      portals.forEach((portal) => {
        const dx = Math.abs(player.position.x - portal.x * TILE_SIZE);
        const dy = Math.abs(player.position.y - portal.y * TILE_SIZE);
        if (dx < TILE_SIZE && dy < TILE_SIZE) {
          if (portal.targetMap === 'cidade1') setCurrentMap(cidade1);
          else setCurrentMap(mapaInicial);
          player.position.x = portal.targetX * TILE_SIZE;
          player.position.y = portal.targetY * TILE_SIZE;
        }
      });
    };

    const interval = setInterval(gameLoop, 16);

    return () => clearInterval(interval);
  }, [player, currentMap]);

  return (
    <div style={{ position: 'relative' }}>
      <div id="game-container"></div>
      <HUD player={player} />
      <Inventory player={player} useItem={useItem} />
    </div>
  );
};

export default Game;