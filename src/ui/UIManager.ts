import type { AudioSettings } from '../audio/AudioManager';
import type { HudState, RaceResult } from '../types/game';
import { formatRaceTime } from '../utils/math';

interface MainMenuActions {
  play: () => void;
  settings: () => void;
  controls: () => void;
  credits: () => void;
  exit: () => void;
}

interface SettingsActions {
  back: () => void;
  change: (settings: AudioSettings) => void;
}

interface LobbyActions {
  ready: () => void;
  back: () => void;
}

interface PauseActions {
  resume: () => void;
  menu: () => void;
}

interface ResultsActions {
  continue: () => void;
}

export class UIManager {
  private readonly root: HTMLDivElement;
  private hudRoot: HTMLDivElement | null = null;
  private countdownRoot: HTMLDivElement | null = null;

  constructor(host: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'ui-root';
    host.appendChild(this.root);
  }

  clear(): void {
    this.root.replaceChildren();
    this.hudRoot = null;
    this.countdownRoot = null;
  }

  showLoading(label = 'Loading'): void {
    this.clear();
    this.root.appendChild(this.screen(`${this.title('GoKart Racer')}
      <p class="subtitle">${this.escape(label)}</p>
      <div class="loading-bar"><span></span></div>`));
  }

  showMainMenu(actions: MainMenuActions): void {
    this.clear();
    const screen = this.screen(`${this.title('GoKart Racer')}
      <p class="subtitle">Top-down multiplayer kart racing frontend</p>
      <div class="stack" data-menu></div>`);
    const stack = screen.querySelector('[data-menu]');
    stack?.append(
      this.button('Play', actions.play),
      this.button('Settings', actions.settings, 'secondary'),
      this.button('Controls', actions.controls, 'secondary'),
      this.button('Credits', actions.credits, 'secondary'),
      this.button('Exit', actions.exit, 'danger'),
    );
    this.root.appendChild(screen);
  }

  showSettings(settings: AudioSettings, actions: SettingsActions): void {
    this.clear();
    const screen = this.screen(`${this.title('Settings')}
      <div class="settings-grid">
        <label>Master volume <input data-volume type="range" min="0" max="1" step="0.01" value="${settings.masterVolume}"></label>
        <label><span>Mute audio</span><input data-muted type="checkbox" ${settings.muted ? 'checked' : ''}></label>
        <div class="row" data-actions></div>
      </div>`);
    const volume = screen.querySelector<HTMLInputElement>('[data-volume]');
    const muted = screen.querySelector<HTMLInputElement>('[data-muted]');
    const notify = (): void =>
      actions.change({
        masterVolume: Number(volume?.value ?? settings.masterVolume),
        muted: Boolean(muted?.checked),
      });

    volume?.addEventListener('input', notify);
    muted?.addEventListener('change', notify);
    screen.querySelector('[data-actions]')?.append(this.button('Back', actions.back));
    this.root.appendChild(screen);
  }

  showControls(back: () => void): void {
    this.clear();
    const screen = this.screen(`${this.title('Controls')}
      <div class="list">
        <ul>
          <li>Accelerate: W / Up</li>
          <li>Brake: S / Down</li>
          <li>Steer: A/D or Left/Right</li>
          <li>Drift: Shift / Space</li>
          <li>Boost: E / Ctrl</li>
          <li>Pause: Esc</li>
        </ul>
      </div>
      <div class="stack" data-actions></div>`);
    screen.querySelector('[data-actions]')?.append(this.button('Back', back));
    this.root.appendChild(screen);
  }

  showCredits(back: () => void): void {
    this.clear();
    const screen = this.screen(`${this.title('Credits')}
      <p class="subtitle">Frontend prototype built with TypeScript, Vite, and PixiJS.</p>
      <div class="stack" data-actions></div>`);
    screen.querySelector('[data-actions]')?.append(this.button('Back', back));
    this.root.appendChild(screen);
  }

  showLobby(ready: boolean, actions: LobbyActions): void {
    this.clear();
    const screen = this.screen(`${this.title('Lobby')}
      <p class="subtitle">${ready ? 'Ready. Waiting for race start...' : 'Waiting for players...'}</p>
      <div class="list">
        <h3>Players</h3>
        <ul>
          <li>You ${ready ? '- Ready' : '- Not ready'}</li>
          <li>Mika - Ready</li>
          <li>Rin - Ready</li>
        </ul>
      </div>
      <div class="loading-bar"><span></span></div>
      <div class="stack" data-actions></div>`);
    screen.querySelector('[data-actions]')?.append(
      this.button(ready ? 'Ready' : 'Ready Up', actions.ready),
      this.button('Back', actions.back, 'secondary'),
    );
    this.root.appendChild(screen);
  }

  showHud(initial: HudState): void {
    this.clear();
    const hud = document.createElement('div');
    hud.className = 'hud';
    hud.innerHTML = `<div class="hud-top">
        <div class="hud-cluster">
          ${this.metric('Lap', 'lap')}
          ${this.metric('Position', 'position')}
          ${this.metric('Timer', 'timer')}
          ${this.metric('Ping', 'ping')}
          ${this.metric('FPS', 'fps')}
        </div>
        <div class="leaderboard">
          <h3>Leaderboard</h3>
          <ol data-leaderboard></ol>
        </div>
      </div>
      <div class="hud-bottom">
        <div class="speedometer"><div><strong data-speed>0</strong><span>km/h</span></div></div>
        <div class="hud-cluster">
          <div class="minimap" aria-label="Minimap placeholder"></div>
          <div class="powerup" data-powerup>--</div>
        </div>
      </div>`;
    this.root.appendChild(hud);
    this.hudRoot = hud;
    this.updateHud(initial);
  }

  updateHud(state: HudState): void {
    if (!this.hudRoot) return;
    this.setMetric('lap', `${state.lap}/${state.lapCount}`);
    this.setMetric('position', `${state.racePosition}`);
    this.setMetric('timer', formatRaceTime(state.raceTime));
    this.setMetric('ping', state.ping === null ? '--' : `${state.ping}ms`);
    this.setMetric('fps', `${Math.round(state.fps)}`);
    this.setText('[data-speed]', `${Math.round(Math.abs(state.speed))}`);
    this.setText('[data-powerup]', state.powerup || '--');

    const leaderboard = this.hudRoot.querySelector('[data-leaderboard]');
    if (!leaderboard) return;
    leaderboard.replaceChildren(
      ...state.players
        .slice()
        .sort((a, b) => a.racePosition - b.racePosition)
        .map((player) => {
          const item = document.createElement('li');
          item.textContent = `${player.name} L${player.lap}`;
          return item;
        }),
    );
  }

  showCountdown(value: number | 'GO'): void {
    if (!this.countdownRoot) {
      this.countdownRoot = document.createElement('div');
      this.root.appendChild(this.countdownRoot);
    }
    this.countdownRoot.className = 'countdown';
    this.countdownRoot.textContent = String(value);
  }

  hideCountdown(): void {
    this.countdownRoot?.remove();
    this.countdownRoot = null;
  }

  showPause(actions: PauseActions): void {
    this.clear();
    const screen = this.screen(`${this.title('Paused')}
      <div class="stack" data-actions></div>`);
    screen.querySelector('[data-actions]')?.append(
      this.button('Resume', actions.resume),
      this.button('Main Menu', actions.menu, 'secondary'),
    );
    this.root.appendChild(screen);
  }

  showResults(results: RaceResult[], actions: ResultsActions): void {
    this.clear();
    const rows = results
      .map(
        (result) =>
          `<li>#${result.rank} ${this.escape(result.name)} - ${formatRaceTime(
            result.totalTime,
          )} / Best ${formatRaceTime(result.bestLap)}</li>`,
      )
      .join('');
    const screen = this.screen(`${this.title('Results')}
      <div class="list"><h3>Final rankings</h3><ul>${rows}</ul></div>
      <div class="stack" data-actions></div>`);
    screen.querySelector('[data-actions]')?.append(this.button('Continue', actions.continue));
    this.root.appendChild(screen);
  }

  showDisconnected(reconnect: () => void): void {
    this.clear();
    const screen = this.screen(`${this.title('Disconnected')}
      <p class="subtitle">The frontend is offline from the race service.</p>
      <div class="stack" data-actions></div>`);
    screen.querySelector('[data-actions]')?.append(this.button('Back to Menu', reconnect));
    this.root.appendChild(screen);
  }

  private screen(content: string): HTMLDivElement {
    const screen = document.createElement('div');
    screen.className = 'screen';
    screen.innerHTML = `<div class="panel">${content}</div>`;
    return screen;
  }

  private title(text: string): string {
    return `<h1 class="title">${this.escape(text)}</h1>`;
  }

  private metric(label: string, key: string): string {
    return `<div class="metric"><small>${label}</small><strong data-metric="${key}">--</strong></div>`;
  }

  private button(label: string, onClick: () => void, variant = ''): HTMLButtonElement {
    const button = document.createElement('button');
    button.className = `button ${variant}`.trim();
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', onClick);
    return button;
  }

  private setMetric(key: string, value: string): void {
    this.setText(`[data-metric="${key}"]`, value);
  }

  private setText(selector: string, value: string): void {
    const element = this.hudRoot?.querySelector(selector);
    if (element) element.textContent = value;
  }

  private escape(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }
}
