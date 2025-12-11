import React from 'react';
import { Character } from '../models/Character';

interface InventoryProps {
  player: Character;
  useItem: (itemId: string) => void;
}

const Inventory: React.FC<InventoryProps> = ({ player, useItem }) => {
  return (
    <div style={{
      position: 'absolute', bottom: 10, left: 10,
      backgroundColor: 'rgba(0,0,0,0.7)', padding: 10, borderRadius: 8
    }}>
      <h3 style={{ color: 'white', margin: '0 0 5px 0' }}>Inventário</h3>
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
        {player.inventory.map(item => (
          <button 
            key={item.id} 
            style={{ padding: '5px 10px', borderRadius: 4 }} 
            onClick={() => useItem(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Inventory;