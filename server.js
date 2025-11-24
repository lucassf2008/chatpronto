const express = require('express');
const path = require('path');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
let PORT = process.env.PORT || 3000; // Porta padrão

// Função para iniciar o servidor e tentar outra porta se necessário
function startServer(port) {
  const server = http.createServer(app);
  const io = socketIO(server);

  // Servir arquivos da pasta public
  app.use(express.static(path.join(__dirname, 'public')));

  // Página principal
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  // WebSocket
  io.on('connection', (socket) => {
    console.log('🟢 Usuário conectado');

    socket.on('chat message', (data) => {
      io.emit('chat message', data);
    });

    socket.on('disconnect', () => {
      console.log('🔴 Usuário desconectado');
    });
  });

  // Iniciar servidor
  server.listen(port, () => {
    console.log(`🚀 Servidor rodando na porta ${port}`);
    console.log(`👉 Acesse: http://localhost:${port}`);
  });

  // Se a porta já estiver em uso, tenta a próxima
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`⚠️ Porta ${port} está ocupada. Tentando a porta ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error("❌ Erro inesperado:", err);
    }
  });
}

// Iniciar
startServer(PORT);
