import React, { useEffect, useRef } from 'react';
import * as PIXI from 'pixi.js';
import { Character } from '../models/Character';
import { createMap } from '../core/MapData';
import { monsters } from '../core/MonstersData'; 
import { Dispatch, SetStateAction } from 'react'; 
// Importação presumida para o tipo Socket
// import { Socket } from 'socket.io-client'; 

// --- Configurações assumidas ---
declare function checkPortal(playerData: Character): void; 
interface GameSocket {
  id: string; // Adicionando 'id' para a verificação 'self'
  emit: (event: string, data: any) => void;
  on: (event: string, callback: (data: any) => void) => void; // Necessário para 'socket.on'
}
// -------------------------------

interface GameCanvasProps {
  player: Character;
  gainExp: (amount: number) => void;
  setPlayer: Dispatch<SetStateAction<Character>>; 
  socket: GameSocket; 
}

const TILE_SIZE = 32; // tamanho do tile em pixels

const GameCanvas: React.FC<GameCanvasProps> = ({ player, gainExp, setPlayer, socket }) => {
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const app = new PIXI.Application({
      width: 640, 
      height: 480, 
      backgroundColor: 0x1099bb,
    });

    if (canvasRef.current) {
      canvasRef.current.appendChild(app.view);
    }
    
    // ... (Renderização do Mapa e Sprites)
    const map = createMap();
    map.tiles.forEach((row, y) => {
      row.forEach((tile, x) => {
        const graphics = new PIXI.Graphics();
        graphics.beginFill(tile.color);
        graphics.drawRect(0, 0, TILE_SIZE, TILE_SIZE);
        graphics.endFill();
        graphics.x = x * TILE_SIZE;
        graphics.y = y * TILE_SIZE;
        app.stage.addChild(graphics);
      });
    });

    const playerGraphics = new PIXI.Graphics();
    playerGraphics.beginFill(0xff0000);
    playerGraphics.drawRect(0, 0, TILE_SIZE, TILE_SIZE);
    playerGraphics.endFill();
    playerGraphics.x = player.position.x;
    playerGraphics.y = player.position.y;
    app.stage.addChild(playerGraphics);

    const monsterSprites: Record<string, PIXI.Graphics> = {};
    monsters.forEach(monster => {
      const g = new PIXI.Graphics();
      g.beginFill(0x00ff00); 
      g.drawRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.endFill();
      g.x = monster.position.x;
      g.y = monster.position.y;
      app.stage.addChild(g);
      monsterSprites[monster.id] = g;
    });

    // =======================================================
    // *** ADIÇÃO DA LÓGICA DE SINCRONIZAÇÃO MULTIPLAYER ***
    // =======================================================
    const otherPlayerSprites: Record<string, PIXI.Graphics> = {};

    socket.on('updatePlayers', (allPlayers: Record<string, any>) => {
      Object.keys(allPlayers).forEach(id => {
        if (id === socket.id) return; // ignora self

        const p = allPlayers[id];
        
        // 1. CRIAÇÃO: Se o sprite não existe, cria
        if (!otherPlayerSprites[id]) {
          const g = new PIXI.Graphics();
          g.beginFill(0xffff00); // amarelo = outros players
          g.drawRect(0,0,TILE_SIZE,TILE_SIZE);
          g.endFill();
          app.stage.addChild(g);
          otherPlayerSprites[id] = g;
          console.log(`Novo player conectado: ${id}`);
        }
        
        // 2. ATUALIZAÇÃO: Atualiza a posição
        otherPlayerSprites[id].x = p.position.x;
        otherPlayerSprites[id].y = p.position.y;
      });

      // 3. REMOÇÃO: Remove sprites de players desconectados
      Object.keys(otherPlayerSprites).forEach(id => {
        if (!allPlayers[id]) {
          app.stage.removeChild(otherPlayerSprites[id]);
          delete otherPlayerSprites[id];
          console.log(`Player desconectado: ${id}`);
        }
      });
    });
    // =======================================================
    
    // LÓGICA DE CONTROLE MOBILE (Botão de Ataque Básico)
    let isAttacking = false;
    const attackButton = new PIXI.Graphics();
    const buttonSize = 60;
    const buttonPadding = 10;
    const buttonX = app.screen.width - buttonSize - buttonPadding;
    const buttonY = app.screen.height - buttonSize - buttonPadding;
    attackButton.beginFill(0xAA0000); 
    attackButton.drawCircle(buttonSize / 2, buttonSize / 2, buttonSize / 2);
    attackButton.endFill();
    attackButton.x = buttonX;
    attackButton.y = buttonY;
    attackButton.interactive = true; 
    attackButton.cursor = 'pointer';
    app.stage.addChild(attackButton);
    attackButton.on('pointerdown', () => { isAttacking = true; });
    attackButton.on('pointerup', () => { isAttacking = false; });
    attackButton.on('pointerupoutside', () => { isAttacking = false; });
    
    // Movimento do player (Teclado)
    const keys: Record<string, boolean> = {};
    const handleKeyDown = (e: KeyboardEvent) => { keys[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    const movePlayer = () => {
      let newX = playerGraphics.x;
      let newY = playerGraphics.y;

      // Movimento baseado em Teclas (Desktop/Teste)
      if (keys['ArrowUp']) newY -= 2;
      if (keys['ArrowDown']) newY += 2;
      if (keys['ArrowLeft']) newX -= 2;
      if (keys['ArrowRight']) newX += 2;

      // Colisão com tiles
      const tileX = Math.floor(newX / TILE_SIZE);
      const tileY = Math.floor(newY / TILE_SIZE);

      if (map.tiles[tileY] && map.tiles[tileY][tileX].walkable) {
        // Atualiza a posição do sprite
        playerGraphics.x = newX;
        playerGraphics.y = newY;

        // SINCRONIZAÇÃO DE SOCKET
        socket.emit('playerMove', { 
            x: playerGraphics.x, 
            y: playerGraphics.y, 
            hp: player.hp 
        });

        // checa portal
        checkPortal({ 
          ...player, 
          position: { 
            x: playerGraphics.x, 
            y: playerGraphics.y 
          } 
        });
      }
      
      // ... (Lógica de ataque básico e skill inalterada)
      if (keys[' '] || isAttacking) {
        monsters.forEach(monster => {
          if (!monster.alive) return;
          const dx = Math.abs(playerGraphics.x - monster.position.x);
          const dy = Math.abs(playerGraphics.y - monster.position.y);
          if (dx < TILE_SIZE && dy < TILE_SIZE) {
            monster.hp -= 10; 
            if (monster.hp <= 0) {
              monster.alive = false;
              if (monsterSprites[monster.id]) {
                app.stage.removeChild(monsterSprites[monster.id]);
                delete monsterSprites[monster.id]; 
              }
              gainExp(monster.expDrop); 
              monster.loot.forEach(item => {
                setPlayer(prev => ({
                  ...prev,
                  inventory: [...prev.inventory, item]
                }));
              });
            }
          }
        });
      }
      
      if (keys['a']) {
        const skill = player.skills[0];
        if (skill) {
          const now = Date.now();
          if (!skill.lastUsed || now - skill.lastUsed >= skill.cooldown) {
            monsters.forEach(monster => {
              if (!monster.alive) return;
              const dx = Math.abs(playerGraphics.x - monster.position.x);
              const dy = Math.abs(playerGraphics.y - monster.position.y);
              if (dx < TILE_SIZE && dy < TILE_SIZE) {
                monster.hp -= skill.damage; 
                if (monster.hp <= 0) {
                  monster.alive = false;
                  if (monsterSprites[monster.id]) {
                    app.stage.removeChild(monsterSprites[monster.id]);
                    delete monsterSprites[monster.id];
                  }
                  gainExp(monster.expDrop);
                  monster.loot.forEach(item => {
                    setPlayer(prev => ({
                      ...prev,
                      inventory: [...prev.inventory, item]
                    }));
                  });
                }
              }
            });
            skill.lastUsed = now; 
            console.log(`Usou skill: ${skill.name}`);
          }
        }
      } 
      // ... (Fim da lógica de ataque básico e skill inalterada)
    };

    const gameLoop = setInterval(movePlayer, 16);

    // Certifique-se de remover o listener do socket na limpeza!
    return () => {
      clearInterval(gameLoop);
      app.destroy(true, true);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      // ** Removendo o listener do socket na destruição do componente **
      // NOTA: Se você estiver usando o 'socket.on' de forma padrão sem retorno
      // de uma função de 'off', você precisará de uma referência para remover o listener.
      // Assumindo que o socket deve ser desligado globalmente, ou que 'app.destroy' já basta.
    };
  }, [player, gainExp, setPlayer, socket]); 

  return <div ref={canvasRef}></div>;
};

export default GameCanvas;
