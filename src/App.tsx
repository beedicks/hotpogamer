import { useCallback, useEffect, useState, useRef } from 'react';
import type { Player, GamepadInputPacket, RandomizationSettings, HostGameMode, NetworkMessage, ActiveCurse } from './types';
import { webrtcManager } from './utils/webrtcManager';
import { gamepadManager } from './utils/gamepadManager';
import { soundEngine } from './utils/soundEngine';
import { modifierEngine } from './utils/modifierEngine';
import { twitchConnector, type TwitchCommandEvent } from './utils/twitchConnector';

import { RoomLobby } from './components/Room/RoomLobby';
import { RadialCameraRing } from './components/Arena/RadialCameraRing';
import { GameScreen } from './components/Arena/GameScreen';
import { ActivePlayerHUD } from './components/Arena/ActivePlayerHUD';
import { HostControlsPanel } from './components/Host/HostControlsPanel';
import { GamepadDebugger } from './components/Player/GamepadDebugger';
import { CameraSetupModal } from './components/Player/CameraSetupModal';
import { OBSOverlayView } from './components/Streamer/OBSOverlayView';
import { SessionAwardsModal } from './components/Streamer/SessionAwardsModal';

import { Camera, Copy, Check, Users } from 'lucide-react';

const DEFAULT_SETTINGS: RandomizationSettings = {
  mode: 'anarchy',
  minDuration: 5,
  maxDuration: 60,
  secretTimer: true,
  soundEffects: true,
  allowMicroTurns: true,
  preventBackToBack: true,
  fixedRoundRobin: false,
  modifiers: {
    allowInvertedControls: true,
    allowTagTeam: true,
    allowMysteryDriver: true,
    allowHotPotatoBlitz: true,
    curseChance: 0.35,
  },
  twitch: {
    enabled: false,
    channelName: '',
    allowChatCommands: true,
    connected: false,
  },
};

const playerColors = ['#00ff88', '#ff0055', '#00e5ff', '#ffb700', '#a855f7', '#ff5722', '#ec4899', '#3b82f6'];

export function App() {
  const [inRoom, setInRoom] = useState<boolean>(false);
  const [isHost, setIsHost] = useState<boolean>(false);
  const [roomId, setRoomId] = useState<string>('');
  const [localPeerId, setLocalPeerId] = useState<string>('');

  const [players, setPlayers] = useState<Player[]>([]);
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);
  const [copilotPlayerId, setCopilotPlayerId] = useState<string | null>(null);
  const [activeCurse, setActiveCurse] = useState<ActiveCurse>('none');
  const [settings, setSettings] = useState<RandomizationSettings>(DEFAULT_SETTINGS);
  const [gameMode, setGameMode] = useState<HostGameMode>('builtin-tanks');

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [activeInput, setActiveInput] = useState<GamepadInputPacket | null>(null);
  const [copilotInput, setCopilotInput] = useState<GamepadInputPacket | null>(null);

  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showCameraModal, setShowCameraModal] = useState<boolean>(false);
  const [showAwardsModal, setShowAwardsModal] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const [turnDuration, setTurnDuration] = useState<number>(15);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const turnTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isOBSOverlayMode = new URLSearchParams(window.location.search).get('mode') === 'overlay';


  const makeRoomSuffix = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    return Array.from(bytes, (b) => chars[b % chars.length]).join('');
  };

  const handleHostGame = async (name: string) => {
    setIsHost(true);

    // Six random letters/digits (no look-alikes like 0/O or 1/I). Retry if
    // the code happens to be in use already on the connection server.
    let myId = '';
    for (let attempt = 0; attempt < 4 && !myId; attempt++) {
      try {
        myId = await webrtcManager.initialize(`HOTPOG-${makeRoomSuffix()}`);
      } catch {
        if (attempt === 3) {
          setIsHost(false);
          alert('Could not reach the connection server. Check your internet connection and try again.');
          return;
        }
      }
    }
    setLocalPeerId(myId);
    setRoomId(myId);

    const hostPlayer: Player = {
      id: myId,
      name,
      avatarSeed: name,
      isHost: true,
      hasCamera: false,
      cameraEnabled: false,
      micEnabled: false,
      ping: 12,
      controllerConnected: gamepadManager.getCurrentGamepadType() !== 'keyboard',
      controllerType: gamepadManager.getCurrentGamepadType(),
      color: playerColors[0],
      joinedAt: Date.now(),
      totalControlTime: 0,
      turnCount: 0,
      clutchPoints: 0,
    };

    setPlayers([hostPlayer]);
    setActivePlayerId(myId);
    setInRoom(true);

    gamepadManager.setPlayerId(myId);
    gamepadManager.startPolling();

    startNextTurn([hostPlayer], DEFAULT_SETTINGS, null);
  };

  const handleJoinGame = async (name: string, roomCode: string) => {
    setIsHost(false);

    let myId: string;
    try {
      myId = await webrtcManager.initialize();
    } catch {
      alert('Could not reach the connection server. Check your internet connection and try again.');
      return;
    }
    setLocalPeerId(myId);
    setRoomId(roomCode);

    gamepadManager.setPlayerId(myId);
    gamepadManager.startPolling();

    try {
      await webrtcManager.connectToHost(roomCode);

      const joinPlayer: Player = {
        id: myId,
        name,
        avatarSeed: name,
        isHost: false,
        hasCamera: false,
        cameraEnabled: false,
        micEnabled: false,
        ping: 25,
        controllerConnected: gamepadManager.getCurrentGamepadType() !== 'keyboard',
        controllerType: gamepadManager.getCurrentGamepadType(),
        color: playerColors[Math.floor(Math.random() * playerColors.length)],
        joinedAt: Date.now(),
        totalControlTime: 0,
        turnCount: 0,
        clutchPoints: 0,
      };

      webrtcManager.sendTo(roomCode, {
        type: 'JOIN_REQUEST',
        senderId: myId,
        payload: joinPlayer,
        timestamp: Date.now(),
      });

      setInRoom(true);
    } catch {
      gamepadManager.stopPolling();
      webrtcManager.disconnect();
      alert('Could not connect to Host room. Please check the code and try again.');
    }
  };

  const startNextTurn = useCallback(function startNextTurn(
    currentPlayers: Player[],
    currentSettings: RandomizationSettings,
    lastPlayerId: string | null,
    forcedCurse?: ActiveCurse
  ) {
    if (currentPlayers.length === 0) return;

    let candidatePlayers = currentPlayers;
    if (currentSettings.preventBackToBack && currentPlayers.length > 1 && lastPlayerId) {
      candidatePlayers = currentPlayers.filter((p) => p.id !== lastPlayerId);
    }

    const nextPlayer = candidatePlayers[Math.floor(Math.random() * candidatePlayers.length)];

    let curse: ActiveCurse = forcedCurse || modifierEngine.selectTurnCurse(currentSettings.modifiers);

    let coPilotId: string | null = null;
    if (curse === 'tag-team' && currentPlayers.length > 1) {
      const coPilots = currentPlayers.filter((p) => p.id !== nextPlayer.id);
      coPilotId = coPilots[Math.floor(Math.random() * coPilots.length)].id;
    }

    let duration = Math.floor(
      Math.random() * (currentSettings.maxDuration - currentSettings.minDuration + 1)
    ) + currentSettings.minDuration;

    if (curse === 'hot-potato-blitz') {
      duration = Math.floor(Math.random() * 2) + 2;
    } else if (currentSettings.mode === 'anarchy' && currentSettings.allowMicroTurns && Math.random() < 0.2) {
      duration = Math.floor(Math.random() * 3) + 2;
    }

    if (curse !== 'none') {
      if (currentSettings.soundEffects) soundEngine.playCurseSound();
    } else {
      if (currentSettings.soundEffects) soundEngine.playTurnPassSound();
    }

    setActivePlayerId(nextPlayer.id);
    setCopilotPlayerId(coPilotId);
    setActiveCurse(curse);
    setTurnDuration(duration);
    setElapsedSeconds(0);

    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id === nextPlayer.id) {
          return { ...p, turnCount: p.turnCount + 1 };
        }
        return p;
      })
    );

    webrtcManager.broadcast({
      type: 'TURN_SWITCH',
      senderId: currentPlayers.find(p => p.isHost)?.id || localPeerId,
      payload: {
        activePlayerId: nextPlayer.id,
        copilotPlayerId: coPilotId,
        activeCurse: curse,
        duration,
      },
      timestamp: Date.now(),
    });

    if (turnTimerRef.current) clearInterval(turnTimerRef.current);

    turnTimerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;

        setPlayers((pList) =>
          pList.map((p) => (p.id === nextPlayer.id ? { ...p, totalControlTime: p.totalControlTime + 1 } : p))
        );

        if (next >= duration) {
          if (turnTimerRef.current) clearInterval(turnTimerRef.current);
          startNextTurn(currentPlayers, currentSettings, nextPlayer.id);
        }
        return next;
      });
    }, 1000);
  }, [localPeerId]);

  useEffect(() => {
    return twitchConnector.setOnCommand((evt: TwitchCommandEvent) => {
      if (!isHost) return;
      if (evt.command === 'curse' || evt.command === 'invert') {
        startNextTurn(players, settings, activePlayerId, 'inverted');
      } else if (evt.command === 'steal' || evt.command === 'pass') {
        startNextTurn(players, settings, activePlayerId);
      }
    });
  }, [isHost, players, settings, activePlayerId, startNextTurn]);

  useEffect(() => {
    gamepadManager.setOnInput((rawPacket) => {
      if (inRoom) {
        if (isHost) {
          if (activePlayerId === localPeerId) {
            const finalInput = modifierEngine.applyCurseToInput(rawPacket, activeCurse, copilotInput);
            setActiveInput(finalInput);
          }
        } else {
          webrtcManager.sendTo(roomId, {
            type: 'INPUT_PACKET',
            senderId: localPeerId,
            payload: rawPacket,
            timestamp: Date.now(),
          });
        }
      }
    });
  }, [inRoom, isHost, activePlayerId, copilotInput, activeCurse, localPeerId, roomId]);

  useEffect(() => {
    webrtcManager.setOnMessage((msg: NetworkMessage) => {
      if (isHost) {
        if (msg.type === 'JOIN_REQUEST') {
          // Rebuild the player from the request instead of trusting it whole:
          // the id comes from the real connection, nobody else can claim host.
          const req = (msg.payload && typeof msg.payload === 'object') ? msg.payload : {};
          const newPlayer: Player = {
            id: msg.senderId,
            name: (typeof req.name === 'string' && req.name.trim() ? req.name.trim() : 'Player').slice(0, 16),
            avatarSeed: typeof req.avatarSeed === 'string' ? req.avatarSeed.slice(0, 32) : msg.senderId,
            isHost: false,
            hasCamera: !!req.hasCamera,
            cameraEnabled: !!req.cameraEnabled,
            micEnabled: !!req.micEnabled,
            ping: Number.isFinite(req.ping) ? req.ping : 0,
            controllerConnected: !!req.controllerConnected,
            controllerType: ['xbox', 'playstation', 'switch', 'generic', 'keyboard'].includes(req.controllerType) ? req.controllerType : 'keyboard',
            color: playerColors.includes(req.color) ? req.color : playerColors[1],
            joinedAt: Date.now(),
            totalControlTime: 0,
            turnCount: 0,
            clutchPoints: 0,
          };
          setPlayers((prev) => {
            if (!prev.some((p) => p.id === newPlayer.id) && prev.length >= 32) return prev;
            const updated = [...prev.filter((p) => p.id !== newPlayer.id), newPlayer];
            webrtcManager.broadcast({
              type: 'ROOM_STATE_UPDATE',
              senderId: localPeerId,
              payload: {
                players: updated,
                activePlayerId,
                copilotPlayerId,
                activeCurse,
                settings,
                gameMode,
              },
              timestamp: Date.now(),
            });
            return updated;
          });
        } else if (msg.type === 'INPUT_PACKET') {
          if (msg.senderId === activePlayerId) {
            const finalInput = modifierEngine.applyCurseToInput(msg.payload, activeCurse, copilotInput);
            setActiveInput(finalInput);
          } else if (msg.senderId === copilotPlayerId) {
            setCopilotInput(msg.payload);
          }
        }
      } else {
        if (msg.senderId !== roomId) return;
        if (msg.type === 'ROOM_STATE_UPDATE') {
          if (!msg.payload || !Array.isArray(msg.payload.players)) return;
          setPlayers(msg.payload.players);
          setActivePlayerId(msg.payload.activePlayerId);
          setCopilotPlayerId(msg.payload.copilotPlayerId);
          setActiveCurse(msg.payload.activeCurse);
          setSettings(msg.payload.settings);
          setGameMode(msg.payload.gameMode);
        } else if (msg.type === 'TURN_SWITCH') {
          setActivePlayerId(msg.payload.activePlayerId);
          setCopilotPlayerId(msg.payload.copilotPlayerId);
          setActiveCurse(msg.payload.activeCurse);
          setTurnDuration(msg.payload.duration);
          setElapsedSeconds(0);

          if (msg.payload.activeCurse !== 'none') {
            soundEngine.playCurseSound();
          } else {
            soundEngine.playTurnPassSound();
          }

          if (msg.payload.activePlayerId === localPeerId) {
            soundEngine.vibrateGamepad();
          }
        }
      }
    });

    webrtcManager.setOnStream((peerId, stream) => {
      setRemoteStreams((prev) => new Map(prev).set(peerId, stream));
    });

    webrtcManager.setOnPeerDisconnect((peerId) => {
      setPlayers((prev) => prev.filter((p) => p.id !== peerId));
    });
  }, [isHost, localPeerId, roomId, activePlayerId, copilotPlayerId, activeCurse, settings, gameMode, copilotInput]);

  useEffect(() => {
    webrtcManager.setKnownPeers(players.map((p) => p.id));
  }, [players]);

  const handleConfirmCamera = (stream: MediaStream | null) => {
    if (localStream && localStream !== stream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    setLocalStream(stream);
    setShowCameraModal(false);

    if (stream) {
      players.forEach((p) => {
        if (p.id !== localPeerId) {
          webrtcManager.callPeer(p.id, stream);
        }
      });
    }
  };

  const handleRequestScreenShare = async () => {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      setScreenStream(displayStream);
    } catch (e) {
      console.warn('Screen share cancelled:', e);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(roomId);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const activePlayerObj = players.find((p) => p.id === activePlayerId) || null;
  const copilotPlayerObj = players.find((p) => p.id === copilotPlayerId) || null;

  if (isOBSOverlayMode) {
    return (
      <OBSOverlayView
        players={players}
        activePlayerId={activePlayerId}
        localPlayerId={localPeerId}
        localStream={localStream}
        remoteStreams={remoteStreams}
      />
    );
  }

  if (!inRoom) {
    return (
      <RoomLobby
        onHostGame={handleHostGame}
        onJoinGame={handleJoinGame}
        gamepadConnected={gamepadManager.getCurrentGamepadType() !== 'keyboard'}
      />
    );
  }

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      <ActivePlayerHUD
        activePlayer={activePlayerObj}
        copilotPlayer={copilotPlayerObj}
        activeCurse={activeCurse}
        turnDuration={turnDuration}
        elapsedSeconds={elapsedSeconds}
        settings={settings}
        isHost={isHost}
        onSkipTurn={() => startNextTurn(players, settings, activePlayerId)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onOpenAwards={() => setShowAwardsModal(true)}
        onToggleCurseQuick={(curse) => {
          if (activeCurse === curse) {
            setActiveCurse('none');
          } else {
            setActiveCurse(curse);
            if (curse === 'tag-team' && players.length > 1) {
              const candidates = players.filter((p) => p.id !== activePlayerId);
              setCopilotPlayerId(candidates[0].id);
            }
          }
        }}
      />

      <div className="flex-1 relative">
        <RadialCameraRing
          players={players}
          activePlayerId={activePlayerId}
          copilotPlayerId={copilotPlayerId}
          activeCurse={activeCurse}
          localPlayerId={localPeerId}
          localStream={localStream}
          remoteStreams={remoteStreams}
        >
          <GameScreen
            gameMode={gameMode}
            activeInput={activeInput}
            activePlayerName={activePlayerObj?.name || 'Waiting...'}
            activePlayerColor={activePlayerObj?.color || '#00ff88'}
            isHost={isHost}
            screenStream={screenStream}
            onRequestScreenShare={handleRequestScreenShare}
          />
        </RadialCameraRing>

        <div className="absolute bottom-4 left-4 z-40 flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="px-3 py-2 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl text-xs font-mono font-bold text-emerald-400 flex items-center gap-2 hover:border-emerald-500 transition-all shadow-lg active:scale-95"
          >
            <Users className="w-4 h-4 text-slate-400" />
            <span>ROOM: {roomId}</span>
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          <button
            onClick={() => setShowCameraModal(true)}
            className="p-2 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl text-slate-300 hover:text-white hover:border-slate-700 transition-all shadow-lg active:scale-95"
            title="Webcam & Audio Settings"
          >
            <Camera className="w-4 h-4 text-emerald-400" />
          </button>
        </div>

        <div className="absolute bottom-4 right-4 z-40">
          <GamepadDebugger
            inputPacket={gamepadManager.readCurrentInputState()}
            controllerType={gamepadManager.getCurrentGamepadType()}
            isActivePlayer={activePlayerId === localPeerId}
          />
        </div>
      </div>

      {showSettingsModal && (
        <HostControlsPanel
          settings={settings}
          gameMode={gameMode}
          onUpdateSettings={(newSettings) => {
            setSettings(newSettings);
            if (isHost) {
              webrtcManager.broadcast({
                type: 'ROOM_STATE_UPDATE',
                senderId: localPeerId,
                payload: { players, activePlayerId, copilotPlayerId, activeCurse, settings: newSettings, gameMode },
                timestamp: Date.now(),
              });
            }
          }}
          onUpdateGameMode={(newMode) => {
            setGameMode(newMode);
            if (isHost) {
              webrtcManager.broadcast({
                type: 'ROOM_STATE_UPDATE',
                senderId: localPeerId,
                payload: { players, activePlayerId, copilotPlayerId, activeCurse, settings, gameMode: newMode },
                timestamp: Date.now(),
              });
            }
          }}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {showCameraModal && (
        <CameraSetupModal
          onConfirm={handleConfirmCamera}
          onClose={() => setShowCameraModal(false)}
        />
      )}

      {showAwardsModal && (
        <SessionAwardsModal
          players={players}
          onClose={() => setShowAwardsModal(false)}
        />
      )}
    </div>
  );
}

export default App;
