import React from 'react';
import { Character } from '../models/Character';

interface HUDProps {
  player: Character;
}

const HUD: React.FC<HUDProps> = ({ player }) => {
  const hpPercent = (player.hp / 100) * 100;
  const mpPercent = (player.mp / 50) * 100;
  const expPercent = (player.exp / (player.level * 50)) * 100;

  return (
    <div style={{ position: 'absolute', top: 10, left: 10, color: 'white', fontFamily: 'Arial' }}>
      <div>Nome: {player.name} | Nível: {player.level}</div>
      <div style={{ width: 200, backgroundColor: 'grey', margin: '5px 0' }}>
        <div style={{ width: `${hpPercent}%`, height: 10, backgroundColor: 'red' }}></div>
      </div>
      <div style={{ width: 200, backgroundColor: 'grey', margin: '5px 0' }}>
        <div style={{ width: `${mpPercent}%`, height: 10, backgroundColor: 'blue' }}></div>
      </div>
      <div style={{ width: 200, backgroundColor: 'grey', margin: '5px 0' }}>
        <div style={{ width: `${expPercent}%`, height: 10, backgroundColor: 'yellow' }}></div>
      </div>
    </div>
  );
};

export default HUD;