// =========================================================================
// Amir Temur Shaxmati — Server-siz Onlayn O'yin Klienti (GitHub Pages mos!)
// 1) Bir brauzerning 2 tabida: BroadcastChannel orqali bir zumda ulanadi.
// 2) Turli qurilmalar o'rtasida: PeerJS WebRTC P2P orqali xona kodi bilan ulanadi.
// =========================================================================

const CHANNEL_PREFIX = 'amir_temur_arena_v1_';
const PEER_PREFIX = 'amir-temur-shaxmat-';

export function generateRoomCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TEMUR-${num}`;
}

export function normalizeRoomCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
}

export function createArenaOnlineClient(callbacks = {}) {
  const {
    onStatus = () => {},
    onMessage = () => {},
    onConnected = () => {},
    onDisconnected = () => {}
  } = callbacks;

  let roomCode = '';
  let myColor = 'w';
  let channel = null;
  let peer = null;
  let conn = null;
  let connected = false;
  let transport = 'none'; // 'none' | 'tab' | 'p2p'
  const senderId = `p_${Math.random().toString(36).slice(2, 10)}`;

  function send(payload) {
    const msg = { ...payload, _sender: senderId, _ts: Date.now() };
    if (channel) {
      try {
        channel.postMessage(msg);
      } catch (e) {}
    }
    if (conn && conn.open) {
      try {
        conn.send(msg);
      } catch (e) {}
    }
  }

  function handleIncoming(msg, source) {
    if (!msg || typeof msg !== 'object') return;
    if (msg._sender === senderId) return;

    if (msg.type === 'hello' && !connected) {
      connected = true;
      transport = source;
      onConnected({ roomCode, myColor, transport });
      onStatus(`Ulandi (${source === 'p2p' ? 'P2P internet' : '2-tab'}) — ${roomCode}`);
      if (myColor === 'w') {
        send({ type: 'hello_ack', color: 'b' });
      }
      return;
    }
    if (msg.type === 'hello_ack' && !connected) {
      connected = true;
      transport = source;
      onConnected({ roomCode, myColor, transport });
      onStatus(`Ulandi (${source === 'p2p' ? 'P2P internet' : '2-tab'}) — ${roomCode}`);
      return;
    }

    onMessage(msg);
  }

  function setupBroadcastChannel(code) {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      channel = new BroadcastChannel(CHANNEL_PREFIX + code);
      channel.onmessage = (ev) => handleIncoming(ev.data, 'tab');
    } catch (e) {
      channel = null;
    }
  }

  async function loadPeerClass() {
    try {
      const mod = await import(/* @vite-ignore */ 'https://esm.sh/peerjs@1.5.4?bundle');
      return mod.Peer || mod.default || null;
    } catch (e) {
      return null;
    }
  }

  function wirePeerConn(c) {
    conn = c;
    c.on('open', () => {
      connected = true;
      transport = 'p2p';
      send({ type: 'hello' });
      onConnected({ roomCode, myColor, transport: 'p2p' });
      onStatus(`Ulandi (P2P internet) — ${roomCode}`);
    });
    c.on('data', (data) => handleIncoming(data, 'p2p'));
    c.on('close', () => {
      connected = false;
      onDisconnected('Raqib xonadan chiqdi');
      onStatus('Raqib uzildi');
    });
    c.on('error', () => {
      onStatus('P2P ulanishda xato (lokal 2-tab ishlayveradi)');
    });
  }

  function disconnect() {
    connected = false;
    transport = 'none';
    if (channel) {
      try { channel.close(); } catch (e) {}
      channel = null;
    }
    if (conn) {
      try { conn.close(); } catch (e) {}
      conn = null;
    }
    if (peer) {
      try { peer.destroy(); } catch (e) {}
      peer = null;
    }
    roomCode = '';
  }

  async function createRoom() {
    disconnect();
    roomCode = generateRoomCode();
    myColor = 'w';
    setupBroadcastChannel(roomCode);
    onStatus(`Xona yaratildi: ${roomCode} (raqib kutilmoqda...)`);

    // Turli qurilmalar uchun WebRTC P2P xonasini ham parallel tayyorlaymiz
    const PeerCls = await loadPeerClass();
    if (PeerCls && roomCode) {
      try {
        peer = new PeerCls(PEER_PREFIX + roomCode);
        peer.on('open', () => {
          if (!connected) {
            onStatus(`Xona tayyor: ${roomCode} — havolani do‘stingizga yuboring`);
          }
        });
        peer.on('connection', (incoming) => {
          wirePeerConn(incoming);
        });
        peer.on('error', () => {
          // Offline / firewall bo'lsa ham BroadcastChannel (2-tab) ishlashda davom etadi
        });
      } catch (e) {}
    }

    return { roomCode, myColor };
  }

  async function joinRoom(rawCode) {
    const code = normalizeRoomCode(rawCode);
    if (!code) {
      onStatus('Xona kodini kiriting (masalan: TEMUR-1234)');
      return null;
    }
    disconnect();
    roomCode = code;
    myColor = 'b';
    setupBroadcastChannel(roomCode);
    onStatus(`Ulanmoqda: ${roomCode}...`);

    // Darhol 2-tab kanalida salom yuboramiz
    send({ type: 'hello' });

    const PeerCls = await loadPeerClass();
    if (PeerCls && roomCode === code) {
      try {
        peer = new PeerCls();
        peer.on('open', () => {
          const outConn = peer.connect(PEER_PREFIX + roomCode, { reliable: true });
          wirePeerConn(outConn);
        });
        peer.on('error', () => {
          if (!connected) {
            onStatus(`Xona topilmadi yoki oflayn (${roomCode})`);
          }
        });
      } catch (e) {}
    }

    return { roomCode, myColor };
  }

  return {
    createRoom,
    joinRoom,
    send,
    disconnect,
    getState: () => ({ roomCode, myColor, connected, transport })
  };
}
