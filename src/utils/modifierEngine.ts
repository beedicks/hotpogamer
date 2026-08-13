import type { ActiveCurse, GamepadInputPacket, ModifierSettings } from '../types';

export class ModifierEngine {
  // Select a random curse based on Host Modifier Settings & curse chance
  public selectTurnCurse(settings: ModifierSettings): ActiveCurse {
    if (Math.random() > settings.curseChance) {
      return 'none';
    }

    const availableCurses: ActiveCurse[] = [];

    if (settings.allowInvertedControls) availableCurses.push('inverted');
    if (settings.allowTagTeam) availableCurses.push('tag-team');
    if (settings.allowMysteryDriver) availableCurses.push('mystery-driver');
    if (settings.allowHotPotatoBlitz) availableCurses.push('hot-potato-blitz');

    if (availableCurses.length === 0) return 'none';

    return availableCurses[Math.floor(Math.random() * availableCurses.length)];
  }

  // Transform input packet according to active curse
  public applyCurseToInput(
    input: GamepadInputPacket,
    activeCurse: ActiveCurse,
    copilotInput?: GamepadInputPacket | null
  ): GamepadInputPacket {
    if (activeCurse === 'none' && !copilotInput) return input;

    const modifiedPacket: GamepadInputPacket = {
      ...input,
      buttons: [...input.buttons],
      axes: [...input.axes],
      keyboard: { ...input.keyboard },
    };

    // 1. INVERTED CONTROLS CURSE
    if (activeCurse === 'inverted') {
      modifiedPacket.axes[0] = -modifiedPacket.axes[0]; // Invert LX
      modifiedPacket.axes[1] = -modifiedPacket.axes[1]; // Invert LY

      // Invert WASD keys
      if (modifiedPacket.keyboard['KeyW']) {
        modifiedPacket.keyboard['KeyW'] = false;
        modifiedPacket.keyboard['KeyS'] = true;
      } else if (modifiedPacket.keyboard['KeyS']) {
        modifiedPacket.keyboard['KeyS'] = false;
        modifiedPacket.keyboard['KeyW'] = true;
      }

      if (modifiedPacket.keyboard['KeyA']) {
        modifiedPacket.keyboard['KeyA'] = false;
        modifiedPacket.keyboard['KeyD'] = true;
      } else if (modifiedPacket.keyboard['KeyD']) {
        modifiedPacket.keyboard['KeyD'] = false;
        modifiedPacket.keyboard['KeyA'] = true;
      }
    }

    // 2. TAG TEAM / DUAL CONTROL CURSE
    if (activeCurse === 'tag-team' && copilotInput) {
      // Primary player controls Left Stick (Axes 0 & 1)
      // Co-pilot controls Buttons (Space / Action buttons)
      copilotInput.buttons.forEach((btnState, idx) => {
        if (btnState) {
          modifiedPacket.buttons[idx] = true;
        }
      });

      Object.keys(copilotInput.keyboard).forEach((key) => {
        if (copilotInput.keyboard[key]) {
          modifiedPacket.keyboard[key] = true;
        }
      });
    }

    return modifiedPacket;
  }
}

export const modifierEngine = new ModifierEngine();
