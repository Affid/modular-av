# @modular-av/dock

## 0.18.0

### Minor Changes

- 9d17ffa: Works on Foundry v13 too, from build 351. v14 stays the main version: a
  later release may need it.

### Patch Changes

- 9d17ffa: Scattered over the screen, cameras and the voice panel keep clear of the
  whole list of scenes: the arrow that opens it and, in Foundry v14, the
  scene you view and its levels.
- @modular-av/kit@0.18.0

## 0.17.0

### Minor Changes

- e5fd00a: A gallery of camera backgrounds for the GM. "Background gallery…" in the
  voice and video settings (Video) lets a GM add folders of images, each a
  group with a name of its own, and show or hide groups and single images,
  the module's own included. Players pick from what is shown and need no
  permission to browse files. An image hidden while a player uses it stays
  until they pick another.

  For module authors: a choice's options may name a `group`, which the dock
  shows as a heading, and are read again whenever the choice's `state` tells.

- 60bd947: Players can add camera backgrounds from their own computer, with no
  permission to browse or upload files. The images stay in the player's
  browser and are never uploaded; several can be kept, and removed again.
  A GM can turn this off for players in the background gallery ("Players can
  use their own images"), which covers images by address too.

  For module authors: a control may have `available`, an observable that
  hides it while false.

### Patch Changes

- @modular-av/kit@0.17.0

## 0.16.1

### Patch Changes

- @modular-av/kit@0.16.1

## 0.16.0

### Minor Changes

- e10285a: Themes can ask for room round their tiles apart from the size of their
  frames, and are told the room under the tiles.

  - A theme's `frames.room` is how much room the dock keeps round each
    tile, and `frames.gridRoom` the room while tiles are laid out in a grid
    (docked, floating or in a window of the dock's own). The frame layer
    stays the size of `frames.reach` in every layout. Without either, the
    room is the reach, as before. The dock sets the room it keeps as
    `--mav-dock-room-*` on `.mav-dock`.
  - The grid fits inside the tile list's padding, so a theme can keep room
    round the whole grid for its artwork.
  - `--mav-dock-spare` on the tile list is the height left under the grid,
    and `--mav-dock-tile-room` on each tile the height left under it when
    it ends its column, for themes that draw there.

  Nothing changes for themes that use none of these. The dock's entry
  budget goes from 92 KB to 94 KB for it.

### Patch Changes

- @modular-av/kit@0.16.0

## 0.15.0

### Patch Changes

- @modular-av/kit@0.15.0

## 0.14.1

### Patch Changes

- @modular-av/kit@0.14.1

## 0.14.0

### Minor Changes

- 1a401c8: The dock shows who receives voices (#28). A player whose browser runs a
  module receiving voices gets an ear on their camera's tile and in the
  player list, saying whom each module receives, who refused and who
  hasn't answered. While a module asks for your voice, a line in the voice
  panel says so ("Transcriber wants your voice"), standing out until you
  answer; only the module's title is cut short. It opens the list of those
  modules, unanswered first, each with where it runs, what it receives,
  and an Allow | Refuse pair showing your answer; below, what modules you
  haven't answered get, with a button to the settings. In the settings
  window, another module's choice now sits in the window's two columns,
  and its buttons take their own width. The dock's budgets go to 92,000
  bytes of script and 41,000 of styles.

### Patch Changes

- @modular-av/kit@0.14.0

## 0.13.2

### Patch Changes

- 4a961f1: Krisp's model quality is offered under the noise cancellation choice while
  Krisp is picked, in the voice panel as well as in Voice & Video Settings,
  instead of in a section of its own that the voice panel never showed. A
  noise cancellation choice with only Krisp in it is now titled "Noise
  cancellation" rather than repeating Krisp's name.
- @modular-av/kit@0.13.2

## 0.13.1

### Patch Changes

- 777b065: The voice panel's buttons fit on one row again in a dock of the default
  width: the screen share button had pushed the leave button onto a row of
  its own. The buttons sit a little closer together, 2px apart, set by the
  new `--mav-dock-button-gap` token.
- @modular-av/kit@0.13.1

## 0.13.0

### Minor Changes

- 7ec3bac: Players can share a screen, a window or a browser tab beside their
  camera, from a button in the dock's voice panel. A tab's sound goes too
  where the browser offers it (Chrome, Edge); the whole system's sound is
  left out, since it would send the call's own voices back. LiveKit and P2P
  carry the share's sound; Jitsi carries the picture only, since it sends
  one sound track per player. A share is captured at up to 1080 lines and
  15 frames a second, tuned for text and maps, and shows in a tile of its
  own after the player's camera, whole rather than cropped. A new world
  setting, "Who may share their screen", lets everyone who may send video
  share (the default), only Gamemasters, or nobody. A GM's block on a
  player's video stops their share too: their token carries no screen
  right, their own core stops the share, and every other browser refuses
  it. The browser's own "Stop sharing" button ends a share, and so does
  leaving the call. The API adds `ParticipantState.hasScreen`,
  `LocalState.screenShare`, `commands.startScreenShare` and
  `commands.stopScreenShare`, `ServiceCapabilities.screenShare` and
  `TokenRequest.canPublish.screen`. The core's entry budget goes from
  124,500 to 130,500 bytes. The service contract checks that a
  share and its sound arrive apart from the camera, and that a token
  without the screen right is refused. P2P opens the lines for a share when
  a link starts, so a share needs no new negotiation; it is sent at full
  size with twice the camera's part of each link's upload, taken from the
  same upload budget as the camera. Closes #7.

### Patch Changes

- @modular-av/kit@0.13.0

## 0.12.0

### Minor Changes

- a1e7d21: Players can raise their camera's resolution, for this device: the
  browser's choice (as before, usually 640x480), 360p, 720p or 1080p, under
  Voice & Video Settings, Video, "Resolution". The camera is asked for that
  size, never forced to it, so a camera that can't do it opens at the
  nearest size it has. A running camera is captured again at once, after
  letting the old capture go, since Chrome keeps a camera that is still open
  at its size. The settings window's preview shows the chosen size and lets
  the camera go while a new size is saved, so it can't keep the call's camera
  small. The API adds `VideoResolution`, `LocalState.videoResolution`,
  `commands.setVideoResolution` (resolved once the camera runs at the new
  size) and a camera preview's `resolution`; the service contract checks
  that a camera captured again at a larger size arrives larger. Jitsi is told
  a video effect's camera at the size of its frames, which follow the
  resolution, instead of always 640x480.
- 7285fb1: The dock opens in a normal window of its own, which can be dragged to
  another monitor and go full screen (a button in its header), in every
  browser. Picture-in-Picture stays as "In a window always on top", in Chrome
  and Edge; browsers don't let it go full screen. A window closes with
  Foundry's page. The API adds `windows.popup` beside `windows.pip`, both
  `PageWindows` (`PipWindow` and its kin stay as names for the same types);
  the UI contract checks "a window of its own" against the popup, and the
  window always on top for a UI that offers it (`UIDriver.openOnTop`).
- 5e01a9a: A quiet player can be boosted: the volume in a participant's menu goes up to
  200%, for this client, and is remembered like the volume was. Above 100% the
  core plays them through Web Audio and a limiter just under full scale, so the
  boost can't clip; its code loads with the first boost. Until the browser lets
  that audio run (a page loaded without a click may have to wait for one), they
  play at 100%. `commands.setVolume` takes 0 to 2.

### Patch Changes

- Updated dependencies [21186e7]
  - @modular-av/kit@0.12.0

## 0.11.0

### Patch Changes

- @modular-av/kit@0.11.0

## 0.10.1

### Patch Changes

- ec3fe1b: A menu item whose label takes two lines grows to fit it. In Foundry,
  "Scattered over the screen (the theme's suggestion)" spilled over its
  button's border, and wasn't centred like the other items.
- @modular-av/kit@0.10.1

## 0.10.0

### Minor Changes

- b5d9c1d: The core now owns dry:wet. An effect that declares its `latency` gets a
  dry:wet control: the core delays the dry signal to match and mixes the two,
  so the effect outputs only its processed signal. The wet amount of an effect on a send
  works the same way, with `defaultMix` as its start. Players set both, and
  how much of their voice goes out dry, under Voice & Video Settings, Voice,
  Mix. The API adds `commands.setAudioEffectMix`, `commands.setAudioChannelLevel`,
  `LocalState.audioEffectMix` and `LocalState.audioChannelLevel`.
- 5634974: The dock no longer holds the voice pipeline: its Mix section is gone, and for
  audio it offers only noise suppression. Levels, tails and every other audio
  effect are in `modular-av-audio-mixer`, or the API without it.
- b5d9c1d: The stall watchdog now also watches effects after the gate, each against
  what it hears, and takes out any effect whose level runs away or stops being
  a number. `AudioEffectDefinition.tail` says how long an effect keeps
  sounding, so a long delay isn't taken for stalled before its first echo.
- d873ed6: Voice activity mode can now hold the microphone off when its voice gate
  can't run, instead of sending everything as an open mic. Players choose
  it under Voice & Video Settings, Voice, "If voice activity can't run"
  (sending stays the default). The API adds `LocalState.gateFallback`,
  `LocalState.microphoneHold` and `commands.setGateFallback`; the dock
  shows a `microphone-held` warning, and the UI contract checks it.
- b5d9c1d: A worklet effect can now be just a kernel: `AudioEffectContext.host` runs it
  in the core's worklet, which calls `render()` only while there is sound or
  the effect's `tail` is still ringing, so no effect has to write its own early
  return. A kernel that throws or outputs a non-number is reported as failed
  and silenced. `api.createAudioEffectHost` does the same for a context of your own,
  for an effect's tests and previews. See `docs/voice-routing.md`.
- b5d9c1d: While a tail effect runs, a reverb or delay now rings out after a player
  mutes, deafens or lets go of push to talk, for as long as the effect's `tail`,
  at most 3 s. Nothing said after that reaches an effect, so a tail only carries
  what already went out, and a GM's block still ends it at once. Players who
  want the old behaviour turn on "Cut reverb and delay when my microphone
  closes" under Voice, Mix. The API adds `LocalState.audioCutTails` and
  `commands.setAudioCutTails`.

### Patch Changes

- 5634974: An effect's cost now says what it costs: "Light on CPU" instead of "Light",
  so nobody reads it as how strongly a noise model works.
- Updated dependencies [5634974]
  - @modular-av/kit@0.10.0

## 0.9.1

### Patch Changes

- @modular-av/api@0.9.1
  - @modular-av/kit@0.9.1

## 0.9.0

### Patch Changes

- @modular-av/api@0.9.0
  - @modular-av/kit@0.9.0

## 0.8.2

### Patch Changes

- d8756e8: A menu's button closes it when clicked again (the microphone's and the
  camera's arrows, a tile's menu, "More controls"); it used to open the
  menu once more.
- Updated dependencies [d8756e8]
  - @modular-av/kit@0.8.2
  - @modular-av/api@0.8.2

## 0.8.1

### Patch Changes

- b531ac1: Fixes from playing with 0.8.0:

  - The camera background's pictures show as proper thumbnails (Foundry's
    button height squeezed them), and the menus no longer scroll sideways.
  - The arrow beside the microphone or the camera looks pressed, its
    chevron turned, while its menu is open.
  - The dock's tooltips open away from its row of buttons (above the voice
    panel at the bottom of the screen, beside the collapsed rail), and a
    click takes the tooltip down so it doesn't sit over the menu it opened.
  - A player's connection details open by their tile, not by the voice
    panel, which may be far away in the scattered layout.
  - The settings window opens in the middle of the screen: it was placed
    for its first, still empty content and grew downwards from there.
  - A tile's menu loads the first time it opens, which keeps the dock's
    first load smaller.

- @modular-av/api@0.8.1
  - @modular-av/kit@0.8.1

## 0.8.0

### Minor Changes

- 67d5dd3: The microphone and the camera have menus: a small arrow beside each
  button (which still mutes, or turns the camera on and off) opens them.
  The microphone's has the microphone and speakers, the input mode, the
  input sensitivity while voice activity is on (the call's own level bar,
  applied at once) and noise cancellation; the camera's has the camera and
  its background. The sliders button no longer duplicates them: it is
  "More controls", there only while another module adds quick controls of
  its own (it shared its name with the settings window's button before).
- 67d5dd3: "Show one player large" shows one player large: their tile across the
  dock with everyone else as thumbnails under it (on a side) or in two rows
  beside it (at the top or bottom), instead of everyone at the largest size.
  It starts with the first other player, not your own camera; a tile's menu
  still picks who. Kit: `fitSpeaker` fits it.

  Collapsed on a side, the dock is a narrow rail of its buttons with the
  status written down it, so Foundry gets the column back (as the slim bar
  does at the top or bottom).

  The voice panel keeps its size while a warning comes and goes (speaking
  while muted turns on and off as you talk): warnings sit beside the
  connection line. At the top or bottom the panel is plain like the header.

### Patch Changes

- Updated dependencies [67d5dd3]
  - @modular-av/kit@0.8.0
  - @modular-av/api@0.8.0

## 0.7.0

### Minor Changes

- e603289: The docked dock resizes. Hovering its inner edge (the one facing the
  canvas) shows a small three-line grip: drag it, or the edge, to make the
  dock wider on the left or right, or taller at the top or bottom. The grip
  also takes the arrow keys, and Home on the grip or a double-click on the
  edge goes back to the theme's size. Each player's size is their own and
  lasts across reloads; on another device it shows from that device's next
  load. The dock is never smaller than 200 × 150 px or more than half
  the window. Themes still set the default with `--mav-dock-width` and
  `--mav-dock-height`, and the edge and grip can be restyled with
  `.mav-dock-edge` and `.mav-dock-edge-grip`.

  Kit: `dragToResize` takes an optional `max()`, read when a drag starts, and
  an edge a drag didn't move keeps its size even outside the limits.

- a1a6672: Docked at the top or bottom, the dock is laid out anew. The header and the
  voice panel are side columns of one width (`--mav-dock-side`), so the tiles
  sit in the middle of the window and stay put; their text and button rows
  line up, and the panel's buttons stay on one line. The tiles take as many
  rows as fit, as the grid always computed, instead of one row that spilled
  sideways at half height; a strip too full to fit scrolls sideways from its
  first tile (which used to be cut off) and with the mouse wheel. Collapsed,
  it is one slim bar that gives Foundry the room back, and at the bottom the
  collapse arrow points down.

### Patch Changes

- 6034109: A scattered tile dragged wider now stops at its largest width (640 px)
  while it is dragged, instead of stretching further and jumping back when
  dropped.
- Updated dependencies [e603289]
  - @modular-av/kit@0.7.0
  - @modular-av/api@0.7.0

## 0.6.0

### Patch Changes

- 363768a: "Plan your modules" is now a signal chain of cards. On air shows what
  the world runs; Next is the setup you build, in the order a call flows:
  effects, the service, the cameras and the Dock's theme. Open a stage to
  see its modules as tiles, each with what it is for and one action; a
  world with no service starts from three common builds. Load in, Go live
  and Soundcheck walk you to Foundry's Setup screen and back, and
  Soundcheck opens each module's settings where they live.

  For module authors: the Voice & Video Settings window can open on a tab
  (`SettingsHost.tab`, a `SettingsWindowTab`; while it is open,
  `SettingsHost.onTabRequest` tells the surface, which keeps what is
  drafted), its code loads when it first opens, and each module's manifest
  can give its card an icon and a few facts (`flags["modular-av"].icon`
  and `.facts`).

- Updated dependencies [363768a]
  - @modular-av/api@0.6.0
  - @modular-av/kit@0.6.0

## 0.5.0

### Minor Changes

- 1301827: The Voice & Video Settings window has tabs (Call, Voice, Video,
  Appearance, and More for other modules' settings that name no tab) and is
  wider. Nothing changes until Save: the footer says what is unsaved and
  whether saving reloads the page, and Reset puts everything back.

  - Call: a GM turns calls off or on, picks the service and the relay
    server here, without Foundry's own window. A player sees whether calls
    are on.
  - Voice: push to talk's key is set in place (click, then press the key);
    voice activity shows the microphone's level as you speak, even outside
    a call.
  - Video: a preview of your camera, with the background effect you drafted,
    even outside a call.
  - Each effect group is one control: Off and its effects as buttons (a
    list when there are more than two), with the chosen effect's own
    settings under it. The quick controls use it too.
  - Appearance: a GM picks one theme, for everyone; a player sees "As the
    GM chose" and can pick their own.

### Patch Changes

- d6bd349: Input sensitivity is set on the level bar itself, as in Discord: your
  level fills the bar (green while you're heard) and the threshold is a
  handle on the same scale, its value in dB beside it. With "Set it
  automatically" on, the handle goes and the bar shows the gate's own
  threshold. The slider and the meter used to sit apart on different
  scales, with no value shown.
- Updated dependencies [f5b2bcb]
- Updated dependencies [fda84f1]
  - @modular-av/kit@0.5.0
  - @modular-av/api@0.5.0

## 0.4.0

### Minor Changes

- be36f7d: Plan your modules: GMs open an assembly board from the core's module
  settings or the Voice & Video Settings window. Every Modular A/V module
  is a piece: put the service, the cameras and the effects you want on the
  board; it gives the fewest links to install on Foundry's Setup screen
  (copy them, save a file or whisper them to yourself), then turns modules
  on and off for the world, never leaving it without its running service.
  Updates and new modules come from the family's catalog on GitHub (a
  world setting turns asking GitHub off). With no service enabled, a GM is
  told which exist; the settings window says the effects are modules of
  their own. Installing a module now offers what it needs: every family
  relationship carries its manifest URL, and the core recommends only the
  dock. `SettingsHost.openModules()` is new in the API.

### Patch Changes

- Updated dependencies [be36f7d]
  - @modular-av/api@0.4.0
  - @modular-av/kit@0.4.0

## 0.3.1

### Patch Changes

- Connection details, readable and in the voice panel as in Discord: the
  panel opens with your connection (signal bars, round trip, service and
  path, or Reconnecting). A click shows the round trip over the last
  minute, your numbers and every player's link; a player's menu shows
  their link with a Details button. They used to sit in a menu, cut off.
- A scattered camera follows the pointer and stays where it's dropped: it
  no longer flickers back to its old spot mid-drag, nor saves that spot.
  Docked on the right, the dock stays above Foundry's collapsed sidebar
  instead of hiding under it.
- @modular-av/api@0.3.1
  - @modular-av/kit@0.3.1

## 0.3.0

### Minor Changes

- 8e37fee: The dock's scattered layout: every camera on its own, against a corner or
  edge of the screen or wherever it is dragged, moved and resized with the
  pointer or the keyboard, saved per player, kept clear of Foundry's
  sidebar, controls, hotbar and chat. A GM can save the arrangement as a
  scene's layout for everyone. Themes: other modules register them through
  the dock's API, each player picks one (or follows the world's), and tile
  frames are declared, so the dock leaves room for them.

### Patch Changes

- 33c6e7c: Buttons the dock hides stay hidden in Foundry: the move button no
  longer shows while docked, nor reconnect while connected, nor an empty
  Effects section in the settings window.
- 22d9304: A GM's block switches no longer show "blocked" for a kind the world's
  mode leaves out.
- bd56bf7: With a theme's frames, the docked grid no longer flips between two
  tile sizes.
- Updated dependencies [8e37fee]
- Updated dependencies [8e37fee]
  - @modular-av/api@0.3.0
  - @modular-av/kit@0.3.0

## 0.2.0

### Patch Changes

- No changes of its own: released alongside `modular-av-jitsi`, since
  every module shares one version until 1.0.

## 0.1.0

### Minor Changes

- First release. The Discord-like camera dock (docked, floating or in a
  window of its own), voice panel, voice and video settings window and
  player list badges; it shows the effects and controls other modules add,
  choices with pictures as thumbnails. A player's dock layout from LiveKit
  AVClient comes along once.

### Patch Changes

- Updated dependencies
  - @modular-av/api@0.1.0
  - @modular-av/kit@0.1.0
