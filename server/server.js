const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let players = {}; // armazenar dados dos players

io.on('connection', (socket) => {
  console.log(`Novo player conectado: ${socket.id}`);

  // Recebe dados iniciais do player
  socket.on('playerJoin', (player) => {
    players[socket.id] = player;
    io.emit('updatePlayers', players);
  });

  // Atualização de posição
  socket.on('playerMove', (position) => {
    if (players[socket.id]) {
      players[socket.id].position = position;
      io.emit('updatePlayers', players);
    }
  });

  // PvP ataque
  socket.on('playerAttack', ({ targetId, damage }) => {
    if (players[targetId]) {
      players[targetId].hp -= damage;
      if (players[targetId].hp <= 0) {
        players[targetId].hp = 0;
      }
      io.emit('updatePlayers', players);
    }
  });

  // Player desconecta
  socket.on('disconnect', () => {
    delete players[socket.id];
    io.emit('updatePlayers', players);
    console.log(`Player desconectou: ${socket.id}`);
  });
});

server.listen(3001, () => console.log('Servidor Socket.IO rodando na porta 3001'));