const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static('public'));

let clients = new Set();

wss.on('connection', ws => {
  clients.add(ws);

  // 接続人数を送信
  broadcast({ type: 'count', value: clients.size });

  ws.on('message', msg => {
    const data = JSON.parse(msg);
    broadcast(data, ws); // 自分以外に送る
  });

  ws.on('close', () => {
    clients.delete(ws);
    broadcast({ type: 'count', value: clients.size });
  });
});

function broadcast(data, exclude) {
  for (let client of clients) {
    if (client !== exclude && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  }
}

server.listen(3000, () => console.log('Server on http://localhost:3000'));
