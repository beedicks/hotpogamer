export type GamepadType = 'xbox' | 'playstation' | 'switch' | 'generic' | 'keyboard';

export interface Player {
  id: string;
  name: string;
  avatarSeed: string;
  isHost: boolean;
  hasCamera: boolean;
  cameraEnabled: boolean;
  micEnabled: boolean;
  ping: number;
  controllerConnected: boolean;
  controllerType: GamepadType;
  color: string;
  joinedAt: number;
  // Session stats
  totalControlTime: number; // in seconds
  turnCount: number;
  clutchPoints: number;
}

export type RandomizationMode = 'anarchy' | 'custom';

export type ActiveCurse = 'none' | 'inverted' | 'tag-team' | 'mystery-driver' | 'hot-potato-blitz';

export interface ModifierSettings {
  allowInvertedControls: boolean;
  allowTagTeam: boolean;
  allowMysteryDriver: boolean;
  allowHotPotatoBlitz: boolean;
  curseChance: number; // 0.0 to 1.0 (e.g. 0.35 = 35% chance per turn)
}

export interface TwitchConfig {
  enabled: boolean;
  channelName: string;
  allowChatCommands: boolean; // !curse, !steal, !pass
  connected: boolean;
}

export interface RandomizationSettings {
  mode: RandomizationMode;
  minDuration: number;       // In seconds (e.g. 5)
  maxDuration: number;       // In seconds (e.g. 60)
  secretTimer: boolean;      // Hides exact countdown from player for maximum tension!
  soundEffects: boolean;     // Web Audio synthesizer swap/warning chimes
  allowMicroTurns: boolean;  // Enables 2-4 second sudden panic turns in Anarchy Mode
  preventBackToBack: boolean;// Prevents the same player from getting consecutive turns
  fixedRoundRobin: boolean;  // Option for structured turns instead of random
  modifiers: ModifierSettings;
  twitch: TwitchConfig;
}

export type HostGameMode = 'builtin-tanks' | 'builtin-racer' | 'screenshare';

export interface TurnState {
  activePlayerId: string | null;
  copilotPlayerId: string | null; // For Tag Team Dual Control
  activeCurse: ActiveCurse;
  turnStartTime: number;
  turnDuration: number;
  isPaused: boolean;
  turnCount: number;
}

export interface GamepadInputPacket {
  playerId: string;
  timestamp: number;
  buttons: boolean[];        // 16 standard game controller buttons
  axes: number[];           // [LX, LY, RX, RY] range -1.0 to 1.0
  keyboard: { [key: string]: boolean };
}

export interface NetworkMessage {
  type:
    | 'JOIN_REQUEST'
    | 'ROOM_STATE_UPDATE'
    | 'INPUT_PACKET'
    | 'TURN_SWITCH'
    | 'TOGGLE_CAMERA'
    | 'TOGGLE_MIC'
    | 'PING'
    | 'PONG'
    | 'HOST_SETTINGS_UPDATE'
    | 'TWITCH_COMMAND_TRIGGER';
  senderId: string;
  payload: any;
  timestamp: number;
}
