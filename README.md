# HotPogamer

[![Build check](https://github.com/beedicks/hotpogamer/actions/workflows/check.yml/badge.svg)](https://github.com/beedicks/hotpogamer/actions/workflows/check.yml) ![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)

A pass-the-controller party game that runs in the browser. One person hosts, friends join with a room code, and control of the game jumps between players at secret random times, anywhere from a few seconds to a minute. Whoever has control lights up green and their webcam goes live. Nobody knows when it's going to switch.

Built with React, TypeScript and Vite. Players connect peer-to-peer over WebRTC (PeerJS).

## Features

- **Rooms designed for 2–32 players** (large rooms haven't been load-tested yet). The host shares a code like `HOTPOG-K7Q2MX` and players join from their own browsers.
- **Secret turn timer** with Anarchy mode, which picks a random player for a random duration.
- **Curses** the host can switch on: inverted controls, Tag Team (two players share the controller), Mystery Driver (the camera hides who's driving) and Hot Potato Blitz (very short turns).
- **Two built-in games:** Cyber Tanks and Neon Racer.
- **Screen share mode**, so the host can show another game to the room. Remote inputs only drive the built-in games.
- **Controllers:** Xbox, PlayStation, Switch Pro and generic gamepads through the browser Gamepad API, with keyboard as a fallback (WASD/arrows plus Space).
- **Webcam ring** around the game, with red and green frames showing who's in control.
- **Twitch chat (read-only):** viewers can type `!curse`, `!steal`, `!pass`, `!anarchy` or `!invert`. It connects anonymously, so no Twitch login is needed.
- **OBS overlay:** add `?mode=overlay` to the URL for a transparent browser source.
- **Session awards** at the end of a game.

## Run it

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
npm run dev        # open the printed URL, usually http://localhost:5173
```

To play with friends, host the built site somewhere they can reach:

```bash
npm run build      # static files in dist/
```

`dist/` works on any static host, including GitHub Pages, because asset paths are relative. Browsers only allow webcams on `https://` pages or on `localhost`.

## Privacy and networking

- Video, audio and controller inputs go **directly between players' browsers** (WebRTC). They don't pass through a HotPogamer server.
- To find each other, browsers use PeerJS's free public signalling server (`0.peerjs.com`). To use your own, copy `.env.example` to `.env` and fill it in, or run [peerjs-server](https://github.com/peers/peerjs-server).
- Your camera and microphone are only used after you turn them on in the camera setup, and the browser asks for permission first.
- The app only accepts camera calls from people in the room. Messages are checked when they arrive, so a player can't pretend to be the host or another player.

## Project layout

```
src/
  App.tsx              room state, turns, networking glue
  components/
    Arena/             game screen, camera ring, HUD
    ArcadeGames/       Cyber Tanks and Neon Racer
    Host/              host control panel
    Player/            camera setup, gamepad tester
    Room/              lobby (host / join)
    Streamer/          OBS overlay and session awards
    Modifiers/         curse banner
  utils/               WebRTC, gamepads, sound, Twitch chat, curse logic
```

`npm run lint` runs oxlint, and `npm run check` runs lint plus a full type-checked build. The design document is in `HotPogamer_Codex.txt`.

## License

MIT. See [LICENSE](LICENSE).
