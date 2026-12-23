# Roadmap

What is left before 1.0, and what is known to be open. Nothing here is
scheduled unless it is picked up explicitly.

## The road to 1.0

1.0 is a promise: the core's API (`@modular-av/api`, versioned as the
core) and the dock's theme API ([dock-theming.md](dock-theming.md))
change only with a new major version, and modules stop releasing in
lockstep ([RELEASING.md](RELEASING.md), "Versions from 1.0"). 1.0 is
released when every item below is checked or dropped by the owner.

- [ ] **A month in public use after 0.17.0 with no serious bug**: nothing
      that breaks a call, sends what a player turned off, or loses
      settings. 0.17.0 adds to the module API, which gets that month to
      settle too.
- [ ] **One good session confirmed by a real table on each service**, over
      ordinary home connections.
  - [x] LiveKit: a campaign of six (issue #53).
  - [ ] P2P.
  - [ ] Jitsi.

**Already done**: the API and the dock's theme API reviewed and their
promises written down, the open-mic decision, minimum versions in each
module's requirements, stable manifest URLs, finding the whole family
from inside Foundry, the foundryvtt.com listing of the core, and the
release steps for independent versions.

**Not blocking 1.0**: what is under "Worth measuring" and "Browsers other
than Chromium" below, CI on every push, the Krisp module, the long functions and the flaky
test below, Jitsi as a Service, cameras on tokens and an
external call mode.

## Worth measuring

Looked into when someone reports a problem, or when there is time:

- CPU and memory on a modest laptop with effects on (noise cancellation,
  camera background) during a real session.
- P2P renegotiates a link each time a hidden video is paused (after a
  3 s grace): what that costs a real table.
- CI running the unit and browser tiers on every push, once the GitHub
  Actions quota allows, so releases don't depend on one machine. The
  tests with speed limits fail on a busy machine and need looser limits
  or a run of their own first.

## Not listed yet

- **The dock's themes on foundryvtt.com.** Every other module is listed;
  the seven themes aren't submitted yet. The starter set stays on GitHub.

## Ideas for later

- **Camera backgrounds set by the GM**, for one player, a few or the whole
  party, if the player agrees to it (issue #53).
- **New default backgrounds** that suit tabletop games better. Where the
  art comes from is open.

## Open items

### The core

- **The entry is full**: 148,430 of a 148,500 byte budget
  (`pnpm size:check`), raised step by step from 124,500 since 0.12 and
  last for the cached settings reads. The next core feature needs lazy
  loading or a budget decision.
- **Functions over 50 lines**, mostly factories from the first
  milestones: `createLocalMedia`, `createSession`, `createEffectRunner`,
  `createRemoteMedia`, `createMicrophone`, `createCamera`, and helpers in
  `packages/testing`. ESLint's `max-lines-per-function` at 50 lists them.
- **State refreshes aren't coalesced**: several changes in one task each
  refresh the state.
- **`MountedSurface.unmount` is never called** by the core; the API says
  a minor version may.
- **Push to mute** (the push to talk key in "always" and voice activity
  modes) is ignored.
- **Rooms are named after the world id**: two installs sharing one
  LiveKit project with the same world id would share a room.
- **No token server and no insecure dev mode**: a GM must be online for
  players to join LiveKit or Jitsi.
- **No server-side moderation**: a modified client keeps its publish
  rights until it reconnects, though every receiver refuses its media.
- **LiveKit AVClient settings older than its own world setting** (kept in
  Foundry's `rtcWorldSettings`) aren't imported.

### Plan your modules

- **Another GM applying meanwhile isn't seen** until the window is opened
  again.
- **Surfaces by convention**: Apply makes a UI module's `<id>.cameras`
  and `<id>.settings` the world's choices; a UI module that names its
  surfaces otherwise keeps the old choice until the GM picks it.
- **Two services or two UI modules enabled at once** both show in the one
  slot; the board doesn't pick one, and adding another swaps them all out.

### Tests

- **A flaky browser test**: "two players who join at the same moment link
  once and hear each other" (`packages/p2p/test/browser/mesh.spec.ts`)
  failed twice inside `pnpm verify`, with level 0 at the listener, and
  never in over 300 runs alone or under load. The cause is unknown.
- **The scattered layout and themes are tested in Chromium only.**
- **Foundry's controls are measured by id** for the scattered layout, by
  the ids and structure of v13 and v14: a new Foundry version may move
  them.

### Browsers other than Chromium

- **Safari and Foundry's desktop app aren't tried**; the READMEs say so
  for Safari.
- **Firefox** is tested for joining, media and video both ways, mute, the
  dock and the settings window over P2P (`tests/foundry/firefox.spec.ts`),
  and for sound over LiveKit Cloud in an installed Firefox
  (`tests/foundry/firefox-installed.spec.ts`, opt-in). Not for P2P with
  sound, nor with Firefox's own device prompt (the tests grant devices by
  preference).
- **No camera background in Firefox and Safari**: video effects need
  `MediaStreamTrackProcessor`.
- **A 48 kHz capture context fed by a 44.1 kHz microphone** may fail in
  Firefox (mixed sample rates); unchecked.
- **The noise models and Krisp** aren't tried in Firefox, Safari or
  Foundry's desktop app.
- **Picture-in-Picture per tile** isn't built; the window always on top
  is Chrome and Edge only.

### LiveKit

- **Some players briefly lost audio** in a session of four and got it back
  by reconnecting (issue #53). The cause is unknown; details are asked for
  in the issue.

### P2P

- **`maxQuality` is ignored.**
- **No GM-signed TURN credentials.**
- **The event emitter is copied** in the mock service, LiveKit and P2P: a
  shared runtime helper would break "`api` is types only".
- **Accepted for now**: a malicious player's candidates can make others
  probe any address (inherent to WebRTC), hello and bye tell every user
  in the world who joins, and a player past the cap may show briefly
  before leaving.

### Jitsi

- **Jitsi as a Service** (8x8): tokens signed with the app's private key
  would work from the GM's browser, but its terms for a module where each
  table brings its own account weren't reachable.
- **A shared screen's sound isn't carried**: Jitsi sends one sound track
  per participant, and mixing the share into the microphone would mute
  it with the player.
- **No servers without tokens.**
- **Only Jitsi stable 11248 is tested**; Jitsi publishes no rule for
  which client and server versions work together.
- **A participant without an identity from the server is ignored**, not
  ended on. On a server without `presence_identity` a modified client
  could claim another player's identity (the README makes the module a
  requirement).
- **Two tabs of one player joining at the same moment** can both stay.
- **Plain `ws://` is accepted for `*.local` names**, as for LiveKit.

### Noise cancellation and Krisp

- **GTCRN on a slow machine isn't measured**, and nothing switches to a
  lighter model by itself when one can't keep up.
- **Krisp gets no LiveKit `LocalAudioTrack`**, so it can't pause its
  usage reports while the player is muted, and LiveKit isn't told the
  track has enhanced noise cancellation. Its quality setting applies the
  next time it starts.

### Camera background

- **Swapping blur and replace starts a second worker** beside the first;
  in software WebGL that holds the camera about 2.5 s. One worker shared
  by both would make it seamless. Not measured with a GPU.
- **High quality is checked only for running and cost.**
- **Where WebGL runs in software, High silently runs as Standard**; only
  the setting's hint says so.
- **Closing Foundry's file browser without picking** leaves "From Foundry
  or the web…" waiting until the next pick.
- **The raw camera can go out for a moment as an effect is turned on**:
  the first 20 ms sample in 1 of 40 runs of the fails-closed contract
  test. Left as it is for now.
- **A jump in the two-hour memory soak**: on 0.17.0, the very last sample
  with a replaced background was about 70 MB higher. Seen once and not
  explained; the run passed. Compare at the next long run.
- **A gallery folder on S3** and **adding an image from a detached
  settings window** aren't tried in a browser.
- **A player's own images can't be removed while the GM's rule is off**,
  except the one in use.

### The dock

- **No compact tile layout** (avatars and names only).
- **`dock.layouts.register` isn't public**, until a module needs to add a
  layout.
- **Scattered tiles keep clear of Foundry's controls, not of each
  other.** Tiles that were never placed take the free corners in the
  dock's order, so one can change corner when someone joins.
- **The chat log counts as one of Foundry's controls**: tiles near the
  bottom right move away while new messages show there, and back.
- **A player's arrangements for scenes are never pruned**; the newest 200
  are kept.
- **A theme's `preview` is checked but not shown** anywhere yet.
