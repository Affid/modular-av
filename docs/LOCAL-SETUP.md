# Local setup

Test tiers ([ARCHITECTURE.md](ARCHITECTURE.md), "How it is tested"): unit tests and browser tests
run anywhere with `pnpm verify`; the service contract (`pnpm test:services`)
needs Docker; the end-to-end tier (`pnpm test:foundry`) runs against a real
Foundry in WSL, which needs a licence and so never runs in public CI.

## Settings

Copy `.env.example` to `.env.local` (untracked) and fill it in. Never commit
it. `FOUNDRY_ADMIN_PASSWORD` is the local server's administrator password.

## Foundry VTT

1. Download the **Node.js** build of Foundry v14 from your foundryvtt.com
   account and unpack it to `~/foundry/vtt`:
   `python3 -m zipfile -e FoundryVTT-Node-14.*.zip ~/foundry/vtt`
2. `pnpm foundry:start` runs it with data in `~/foundry/data` on port 30000.
   On the first start, enter the licence key at http://localhost:30000.
3. `pnpm build && pnpm foundry:link` links each module's `dist/` into
   `Data/modules/<id>`. Rebuild (`pnpm --filter @modular-av/core dev` keeps
   building) and reload Foundry to pick up changes.
4. `pnpm foundry:setup` sets everything else up, and is safe to repeat:
   the administrator password from `.env.local` (on the very first run it
   sets it and asks you to restart Foundry), the `dnd5e` system, the
   `modular-av-test` world, the users, and the workspace's modules enabled.
5. `pnpm foundry:check` joins as Gamemaster and Player1, checks each module
   is active with its API and that nothing logs errors, and saves
   screenshots to `test-results/foundry/`.

Users, all without passwords: `Gamemaster`, `Gamemaster2` (to test the token
relay with either GM), `Player1`-`Player3` (Trusted: may broadcast) and
`Player4` (Player: may not broadcast, by Foundry's default permissions).

### Foundry v13

The modules run on v13 too (build 351). Give it an app and a data folder
of its own, and a port; the environment wins over `.env.local`:

```bash
export FOUNDRY_APP_DIR=~/foundry/vtt-13 FOUNDRY_PORT=30013 \
  FOUNDRY_DATA_DIR=~/foundry/data-13-modular-av
```

v13 needs Node 20 or 22 (`pnpm foundry:start` runs the `node` on the
path), while the scripts and tests need the repository's own. In a second
terminal with the same variables, `pnpm foundry:link`, `foundry:setup`,
`foundry:check` and `test:foundry` then work as for v14. Run one Foundry
at a time: a licence covers one.

## LiveKit in Docker

Both `pnpm test:services` and `pnpm test:foundry` start
`livekit/livekit-server:v1.13.8 --dev` in Docker (unless a server already
answers on port 7880) and stop it afterwards. Its development keys are
`devkey` / `secret`; never use them on a reachable server. Docker Desktop
runs containers in a VM, so the ports are published on `127.0.0.1` and
LiveKit announces `127.0.0.1` in its ICE candidates.

To try a call by hand, start it the same way:

```bash
docker run --rm -p 127.0.0.1:7880:7880 -p 127.0.0.1:7881:7881 \
  -p 127.0.0.1:7882:7882/udp livekit/livekit-server:v1.13.8 \
  --dev --bind 0.0.0.0 --node-ip 127.0.0.1
```

then, in the world as a GM: in Foundry's audio/video configuration, set the
mode to audio and video (Foundry asks everyone to reload); Modular A/V: "Voice and video service" = LiveKit; Modular A/V:
LiveKit: server URL `ws://127.0.0.1:7880`, and on each GM's browser the API
key `devkey` and secret `secret`. Players never see the key or secret: a
GM's browser signs their tokens, so a GM must be online for players to join.

### After an interrupted run

A test run that is interrupted leaves its containers behind. Remove them
before the next run; don't only stop them, since stopped Jitsi containers
that start again may answer "service-unavailable" at first. `docker ps -a`
lists what is left. For Jitsi:

```bash
docker compose -f scripts/services/jitsi/compose.yml down
docker compose -f scripts/services/jitsi-open/compose.yml down
```

## LiveKit Cloud

`pnpm test:services:cloud` and `pnpm test:foundry:cloud` run the same
suites against LiveKit Cloud, with `LIVEKIT_URL` (`wss://…`),
`LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` from `.env.local`. The secret
never goes into a URL, and Playwright traces are off in this mode, since
they record evaluated arguments. The outage tests are skipped: Cloud can't
be paused from here. Each run creates short-lived rooms in that project.

## End to end

`pnpm test:foundry` needs Foundry running with the test world
(`pnpm foundry:start`, `pnpm foundry:setup`) and the modules built and
linked (`pnpm build && pnpm foundry:link`). It sets the world's A/V mode,
the service and the server URL itself, logs users in with fake devices and
takes about ten minutes.

## Windows Chrome over CDP

Headless Chromium has no GPU. For camera effects, Picture-in-Picture and
real frame rates, drive Windows Chrome from WSL. Start it from PowerShell
with its own profile folder (Chrome refuses the debugging port on the
default profile):

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-port=9222 `
  --user-data-dir="C:\chrome-test\modular-av" `
  --no-first-run http://localhost:30000
```

WSL's mirrored networking makes it reachable at `localhost:9222`.
`pnpm foundry:check --chrome` runs the check there, one isolated context per
user. Anything on the machine can control a browser with that port open:
never sign that profile into anything, and close it when done.

## HTTPS

Browsers treat `http://localhost` as a secure context, so camera,
microphone, AudioWorklets and Document Picture-in-Picture work locally
without certificates, for every test user in that one Chrome. Another
device (`http://<lan-ip>:30000`) is not a secure context and gets no
camera or microphone. For multi-device tests, put Foundry and LiveKit
(`wss://`) behind a local HTTPS proxy (Caddy or mkcert, which needs the
local CA trusted on each device), or start test Chrome profiles with
`--unsafely-treat-insecure-origin-as-secure=http://<lan-ip>:30000`. Before a
release, test once on a real hosted server with HTTPS and players on
different networks (TURN, NAT).
