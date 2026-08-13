import Peer from 'peerjs';
import type { DataConnection, MediaConnection } from 'peerjs';
import type { NetworkMessage } from '../types';

export class WebRTCManager {
  private peer: Peer | null = null;
  private connections: Map<string, DataConnection> = new Map();
  private mediaCalls: Map<string, MediaConnection> = new Map();
  private myStream: MediaStream | null = null;
  private onMessageCallback: ((msg: NetworkMessage) => void) | null = null;
  private onStreamCallback: ((peerId: string, stream: MediaStream) => void) | null = null;
  private onPeerDisconnectCallback: ((peerId: string) => void) | null = null;
  private peerId: string = '';

  public getPeerId(): string {
    return this.peerId;
  }

  public initialize(customId?: string): Promise<string> {
    return new Promise((resolve) => {
      this.peer = customId ? new Peer(customId) : new Peer();

      this.peer.on('open', (id) => {
        this.peerId = id;
        resolve(id);
      });

      this.peer.on('connection', (conn) => {
        this.setupDataConnection(conn);
      });

      this.peer.on('call', (call) => {
        call.answer(this.myStream || undefined);
        this.setupMediaCall(call);
      });

      this.peer.on('error', (err) => {
        console.error('WebRTC Peer Error:', err);
      });
    });
  }

  public connectToHost(hostPeerId: string): Promise<DataConnection> {
    return new Promise((resolve, reject) => {
      if (!this.peer) return reject(new Error('Peer not initialized'));

      const conn = this.peer.connect(hostPeerId, {
        reliable: false,
      });

      conn.on('open', () => {
        this.setupDataConnection(conn);
        resolve(conn);
      });

      conn.on('error', (err) => reject(err));
    });
  }

  private setupDataConnection(conn: DataConnection) {
    this.connections.set(conn.peer, conn);

    conn.on('data', (data: any) => {
      if (this.onMessageCallback) {
        this.onMessageCallback(data as NetworkMessage);
      }
    });

    conn.on('close', () => {
      this.connections.delete(conn.peer);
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
    }
    this.connections.clear();
    this.mediaCalls.clear();
  }
}

export const webrtcManager = new WebRTCManager();
