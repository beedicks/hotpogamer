import Peer from 'peerjs';
import type { DataConnection, MediaConnection } from 'peerjs';
import type { NetworkMessage } from '../types';

const MESSAGE_TYPES: ReadonlySet<NetworkMessage['type']> = new Set([
  'JOIN_REQUEST',
  'ROOM_STATE_UPDATE',
  'INPUT_PACKET',
  'TURN_SWITCH',
  'TOGGLE_CAMERA',
  'TOGGLE_MIC',
  'PING',
  'PONG',
  'HOST_SETTINGS_UPDATE',
  'TWITCH_COMMAND_TRIGGER',
]);

/** Most peers a room accepts (the host plus 31 players). */
export const MAX_PEERS = 31;

const OPEN_TIMEOUT_MS = 15000;

/**
 * By default PeerJS uses its free public signalling server. Set these in a
 * .env file to use your own (see README):
 *   VITE_PEER_HOST=peer.example.com  VITE_PEER_PORT=443  VITE_PEER_PATH=/  VITE_PEER_SECURE=true
 */
const env = import.meta.env;
const PEER_OPTIONS = env.VITE_PEER_HOST
  ? {
      host: env.VITE_PEER_HOST as string,
      port: Number(env.VITE_PEER_PORT || 443),
      path: (env.VITE_PEER_PATH as string) || '/',
      secure: String(env.VITE_PEER_SECURE ?? 'true') !== 'false',
    }
  : {};
const CONNECT_TIMEOUT_MS = 12000;

export class WebRTCManager {
  private peer: Peer | null = null;
  private connections: Map<string, DataConnection> = new Map();
  private mediaCalls: Map<string, MediaConnection> = new Map();
  private myStream: MediaStream | null = null;
  private onMessageCallback: ((msg: NetworkMessage) => void) | null = null;
  private onStreamCallback: ((peerId: string, stream: MediaStream) => void) | null = null;
  private onPeerDisconnectCallback: ((peerId: string) => void) | null = null;
  private peerId: string = '';
  private knownPeers: Set<string> = new Set();

  public getPeerId(): string {
    return this.peerId;
  }

  /**
   * Opens a connection to the PeerJS signalling server. Rejects (instead of
   * hanging forever) if the requested id is taken, the network is down or
   * the server doesn't answer in time.
   */
  public initialize(customId?: string): Promise<string> {
    if (this.peer) this.disconnect();

    return new Promise((resolve, reject) => {
      const peer = customId ? new Peer(customId, PEER_OPTIONS) : new Peer(PEER_OPTIONS);
      this.peer = peer;
      let opened = false;

      const timer = setTimeout(() => {
        if (!opened) {
          peer.destroy();
          reject(new Error('Timed out reaching the connection server.'));
        }
      }, OPEN_TIMEOUT_MS);

      peer.on('open', (id) => {
        opened = true;
        clearTimeout(timer);
        this.peerId = id;
        resolve(id);
      });

      peer.on('connection', (conn) => {
        if (this.connections.size >= MAX_PEERS) {
          conn.on('open', () => conn.close());
          return;
        }
        this.setupDataConnection(conn);
      });

      // Only answer calls from people in the room, so a stranger who
      // guesses the room code can't pull anyone's webcam feed.
      peer.on('call', (call) => {
        if (!this.connections.has(call.peer) && !this.knownPeers.has(call.peer)) {
          call.close();
          return;
        }
        call.answer(this.myStream || undefined);
        this.setupMediaCall(call);
      });

      peer.on('error', (err) => {
        console.error('WebRTC Peer Error:', err);
        if (!opened) {
          clearTimeout(timer);
          peer.destroy();
          reject(err);
        }
      });
    });
  }

  public connectToHost(hostPeerId: string): Promise<DataConnection> {
    return new Promise((resolve, reject) => {
      const peer = this.peer;
      if (!peer) return reject(new Error('Peer not initialized'));

      const conn = peer.connect(hostPeerId, {
        reliable: false,
      });

      // PeerJS reports an unknown room on the peer, not the connection.
      const onPeerError = (err: { type?: string }) => {
        if (err && err.type === 'peer-unavailable') fail(new Error('Room not found.'));
      };
      const timer = setTimeout(() => fail(new Error('Timed out joining the room.')), CONNECT_TIMEOUT_MS);
      const fail = (err: Error) => {
        clearTimeout(timer);
        peer.off('error', onPeerError);
        conn.close();
        reject(err);
      };

      peer.on('error', onPeerError);

      conn.on('open', () => {
        clearTimeout(timer);
        peer.off('error', onPeerError);
        this.setupDataConnection(conn);
        resolve(conn);
      });

      conn.on('error', (err) => fail(err instanceof Error ? err : new Error(String(err))));
    });
  }

  private setupDataConnection(conn: DataConnection) {
    this.connections.set(conn.peer, conn);

    conn.on('data', (data: unknown) => {
      const msg = data as Partial<NetworkMessage> | null;
      if (!msg || typeof msg !== 'object' || !MESSAGE_TYPES.has(msg.type as NetworkMessage['type'])) return;
      if (this.onMessageCallback) {
        // senderId always comes from the real connection, never from the
        // message body, so one player can't pretend to be another.
        this.onMessageCallback({ ...(msg as NetworkMessage), senderId: conn.peer });
      }
    });

    conn.on('close', () => {
      this.connections.delete(conn.peer);
      const call = this.mediaCalls.get(conn.peer);
      if (call) call.close();
      if (this.onPeerDisconnectCallback) {
        this.onPeerDisconnectCallback(conn.peer);
      }
    });
  }

  private setupMediaCall(call: MediaConnection) {
    this.mediaCalls.set(call.peer, call);

    call.on('stream', (remoteStream) => {
      if (this.onStreamCallback) {
        this.onStreamCallback(call.peer, remoteStream);
      }
    });

    call.on('close', () => {
      this.mediaCalls.delete(call.peer);
    });
  }

  public callPeer(peerId: string, stream: MediaStream) {
    if (!this.peer) return;
    this.myStream = stream;
    const call = this.peer.call(peerId, stream);
    this.setupMediaCall(call);
  }

  /** The current room roster, used to decide whose camera calls to accept. */
  public setKnownPeers(ids: string[]) {
    this.knownPeers = new Set(ids);
  }

  public broadcast(msg: NetworkMessage) {
    this.connections.forEach((conn) => {
      if (conn.open) {
        conn.send(msg);
      }
    });
  }

  public sendTo(peerId: string, msg: NetworkMessage) {
    const conn = this.connections.get(peerId);
    if (conn && conn.open) {
      conn.send(msg);
    }
  }

  public setOnMessage(callback: (msg: NetworkMessage) => void) {
    this.onMessageCallback = callback;
  }

  public setOnStream(callback: (peerId: string, stream: MediaStream) => void) {
    this.onStreamCallback = callback;
  }

  public setOnPeerDisconnect(callback: (peerId: string) => void) {
    this.onPeerDisconnectCallback = callback;
  }

  public disconnect() {
    this.connections.forEach((c) => c.close());
    this.mediaCalls.forEach((mc) => mc.close());
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
    this.connections.clear();
    this.mediaCalls.clear();
    this.knownPeers.clear();
  }
}

export const webrtcManager = new WebRTCManager();
