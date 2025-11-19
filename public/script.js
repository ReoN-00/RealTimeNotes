const socket = new WebSocket(`ws://${location.host}`);

const status = document.getElementById('status');
const typingEl = document.getElementById('typing');
const editor = document.getElementById('editor');

let typingTimer;

// 接続
socket.onopen = () => {
  status.textContent = 'Connected';
};

// メッセージ受け取り
socket.onmessage = event => {
  const data = JSON.parse(event.data);

  if (data.type === 'text') {
    editor.value = data.value; // 他ユーザーの入力を反映
  }

  if (data.type === 'typing') {
    typingEl.textContent = data.value ? "Someone is typing..." : "";
  }

  if (data.type === 'count') {
    status.textContent = `Users online: ${data.value}`;
  }
};

// 入力イベント → サーバに送信
editor.addEventListener('input', () => {
  socket.send(JSON.stringify({
    type: 'text',
    value: editor.value
  }));

  // typing通知
  socket.send(JSON.stringify({ type: 'typing', value: true }));
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    socket.send(JSON.stringify({ type: 'typing', value: false }));
  }, 300);
});
