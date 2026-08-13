import type { GamepadInputPacket, GamepadType } from '../types';

export class GamepadManager {
  private activeKeys: { [key: string]: boolean } = {};
  private animationFrameId: number | null = null;
  private onInputCallback: ((packet: GamepadInputPacket) => void) | null = null;
  private currentGamepadType: GamepadType = 'keyboard';
  private playerId: string = '';

  constructor() {
    this.setupKeyboardListeners();
  }

  public setPlayerId(id: string) {
    this.playerId = id;
  }

  public setOnInput(callback: (packet: GamepadInputPacket) => void) {
    this.onInputCallback = callback;
  }

  private setupKeyboardListeners() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
        }
      }
      this.activeKeys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.activeKeys[e.code] = false;
    });
  }

  public startPolling() {
    if (this.animationFrameId !== null) return;

    const poll = () => {
      const packet = this.readCurrentInputState();
      if (this.onInputCallback && this.playerId) {
        this.onInputCallback(packet);
      }
      this.animationFrameId = requestAnimationFrame(poll);
    };

    this.animationFrameId = requestAnimationFrame(poll);
  }

  public stopPolling() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public readCurrentInputState(): GamepadInputPacket {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    let connectedGp: Gamepad | null = null;

    for (let i = 0; i < gamepads.length; i++) {
      if (gamepads[i] && gamepads[i]?.connected) {
        connectedGp = gamepads[i];
        break;
      }
    }

    const buttons = new Array(16).fill(false);
    const axes = [0, 0, 0, 0];

    if (connectedGp) {
      const id = connectedGp.id.toLowerCase();
      if (id.includes('xbox') || id.includes('x-box') || id.includes('microsoft')) {
        this.currentGamepadType = 'xbox';
      } else if (id.includes('playstation') || id.includes('dualshock') || id.includes('dualsense') || id.includes('sony')) {
        this.currentGamepadType = 'playstation';
      } else if (id.includes('nintendo') || id.includes('switch') || id.includes('pro controller')) {
        this.currentGamepadType = 'switch';
      } else {
        this.currentGamepadType = 'generic';
      }

      connectedGp.buttons.forEach((btn, idx) => {
        if (idx < 16) {
          buttons[idx] = typeof btn === 'object' ? btn.pressed : btn === 1.0;
        }
      });

      const deadzone = 0.12;
      connectedGp.axes.forEach((axisVal, idx) => {
        if (idx < 4) {
          axes[idx] = Math.abs(axisVal) > deadzone ? axisVal : 0;
        }
      });
    } else {
      this.currentGamepadType = 'keyboard';

      let lx = 0;
      let ly = 0;
      if (this.activeKeys['KeyA'] || this.activeKeys['ArrowLeft']) lx -= 1;
      if (this.activeKeys['KeyD'] || this.activeKeys['ArrowRight']) lx += 1;
      if (this.activeKeys['KeyW'] || this.activeKeys['ArrowUp']) ly -= 1;
      if (this.activeKeys['KeyS'] || this.activeKeys['ArrowDown']) ly += 1;

      axes[0] = lx;
      axes[1] = ly;

      buttons[0] = Boolean(this.activeKeys['Space']);
      buttons[1] = Boolean(this.activeKeys['KeyJ']);
      buttons[2] = Boolean(this.activeKeys['KeyK']);
      buttons[3] = Boolean(this.activeKeys['KeyL']);
      buttons[4] = Boolean(this.activeKeys['ShiftLeft']);
      buttons[5] = Boolean(this.activeKeys['KeyE']);
      buttons[9] = Boolean(this.activeKeys['Enter']);
    }

    return {
      playerId: this.playerId,
      timestamp: Date.now(),
      buttons,
      axes,
      keyboard: { ...this.activeKeys },
    };
  }

  public getCurrentGamepadType(): GamepadType {
    return this.currentGamepadType;
  }
}

export const gamepadManager = new GamepadManager();
