export type TwitchCommandType = 'anarchy' | 'curse' | 'steal' | 'pass' | 'invert';

export interface TwitchCommandEvent {
  username: string;
  command: TwitchCommandType;
  rawText: string;
  timestamp: number;
}

class TwitchConnector {
  private ws: WebSocket | null = null;
  private channelName: string = '';
  private onCommandCallback: ((event: TwitchCommandEvent) => void) | null = null;
  private isConnected: boolean = false;

  public setOnCommand(callback: (event: TwitchCommandEvent) => void) {
    this.onCommandCallback = callback;
    return () => {
      if (this.onCommandCallback === callback) this.onCommandCallback = null;
    };
  }

  public connect(channel: string) {
    const name = (channel || '').trim().toLowerCase().replace(/^#/, '');
    // Twitch logins are letters, digits or underscores. Anything else is
    // rejected so it can't be smuggled into the IRC commands below.
    if (!/^[a-z0-9_]{3,25}$/.test(name)) {
      console.warn('Twitch Chat Connector: invalid channel name');
      return;
    }
    this.channelName = name;

    if (this.ws) {
      this.ws.close();
    }

    try {
      this.ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443');

      this.ws.onopen = () => {
        if (!this.ws) return;
        this.ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands');
        this.ws.send(`NICK justinfan${Math.floor(100000 + Math.random() * 899999)}`);
        this.ws.send(`JOIN #${this.channelName}`);
        this.isConnected = true;
      };

      this.ws.onmessage = (event) => {
        // One frame can carry several IRC lines; handle each of them.
        const lines = String(event.data).split('\r\n');
        for (const message of lines) {
          if (!message) continue;
          if (message.startsWith('PING')) {
            this.ws?.send('PONG :tmi.twitch.tv');
          } else if (message.includes('PRIVMSG')) {
            this.parseChatMessage(message);
          }
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
      };

      this.ws.onerror = (err) => {
        console.warn('Twitch Chat Connector notice:', err);
      };
    } catch (e) {
      console.warn('Twitch WebSocket Error:', e);
    }
  }

  private parseChatMessage(raw: string) {
    // Extract username & text from Twitch IRC string
    const match = raw.match(/:(\w+)!\w+@\w+\.tmi\.twitch\.tv PRIVMSG #\w+ :(.*)/);
    if (!match) return;

    const username = match[1];
    const text = match[2].trim().toLowerCase();

    let command: TwitchCommandType | null = null;
    if (text.startsWith('!curse')) command = 'curse';
    else if (text.startsWith('!anarchy')) command = 'anarchy';
    else if (text.startsWith('!steal')) command = 'steal';
    else if (text.startsWith('!pass')) command = 'pass';
    else if (text.startsWith('!invert')) command = 'invert';

    if (command && this.onCommandCallback) {
      this.onCommandCallback({
        username,
        command,
        rawText: text,
        timestamp: Date.now(),
      });
    }
  }

  // Trigger simulated chat command for testing in-app
  public simulateCommand(username: string, command: TwitchCommandType) {
    if (this.onCommandCallback) {
      this.onCommandCallback({
        username,
        command,
        rawText: `!${command}`,
        timestamp: Date.now(),
      });
    }
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  public getIsConnected(): boolean {
    return this.isConnected;
  }
}

export const twitchConnector = new TwitchConnector();
