# @modular-av/cam-background

## 0.18.0

### Minor Changes

- 9d17ffa: Works on Foundry v13 too, from build 351. v14 stays the main version: a
  later release may need it.

### Patch Changes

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

- e5fd00a: The camera background's quality is a choice of Standard and High in the
  voice and video settings again, with its explanation, not a text field.
  For module authors: a setting registered through the core may carry a
  `name`, a `hint` and `choices` for UIs that draw it.
- @modular-av/kit@0.17.0

## 0.16.1

No changes in this release.

## 0.16.0

No changes in this release.

## 0.15.0

No changes in this release.

## 0.14.1

No changes in this release.

## 0.14.0

No changes in this release.

## 0.13.2

No changes in this release.

## 0.13.1

No changes in this release.

## 0.13.0

No changes in this release.

## 0.12.0

### Minor Changes

- 21186e7: A player's setup follows them to another address or browser. Modules
  declare where each setting is kept through the core's new `api.settings`:
  `"player"` (Foundry's user scope, on the server) or `"device"` (this
  browser). The voice effects a player turns on and how they run (places,
  order, levels), the effects' values, the camera background's strength and
  image, the mixer's preset, the mic boost's Even out and their volumes for
  the others are the player's. Microphone sensitivity, the gate fallback, the
  camera's resolution, the mic boost's level, camera effects, blur and Krisp
  quality and devices stay with the device. When the game is ready,
  what a browser kept before moves to the player once, unless the player
  already has their own, so nobody loses their setup on the update. The kit's
  `clientNumber` became `savedNumber`, which takes the storage.

## 0.11.0

No changes in this release.

## 0.10.1

No changes in this release.

## 0.10.0

No changes in this release.

## 0.9.1

### Patch Changes

- @modular-av/api@0.9.1

## 0.9.0

### Patch Changes

- @modular-av/api@0.9.0

## 0.8.2

### Patch Changes

- @modular-av/api@0.8.2

## 0.8.1

### Patch Changes

- @modular-av/api@0.8.1

## 0.8.0

### Patch Changes

- @modular-av/api@0.8.0

## 0.7.0

### Patch Changes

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

## 0.5.0

### Minor Changes

- fda84f1: For module authors: `api.preview.camera(element, { device, effect })` and
  `api.preview.microphone(element, { device, listener })` preview a device
  outside the call, and stop when asked or when the element goes. A
  contributed control can name the `effect` it belongs to, and is shown
  under that effect when it is chosen; a settings section can name its
  `tab` (`"call"`, `"voice"`, `"video"` or `"appearance"`).

  Camera background's strength and picture now show under Blur and Replace
  themselves, instead of in a section of their own.

  The testing package's fake Foundry holds the world's A/V settings as
  `core.rtcWorldSettings`, as Foundry does, and fakes the previews.

### Patch Changes

- Updated dependencies [fda84f1]
  - @modular-av/api@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [be36f7d]
  - @modular-av/api@0.4.0

## 0.3.1

### Patch Changes

- @modular-av/api@0.3.1

## 0.3.0

### Patch Changes

- Updated dependencies [8e37fee]
  - @modular-av/api@0.3.0

## 0.2.0

### Patch Changes

- No changes of its own: released alongside `modular-av-jitsi`, since
  every module shares one version until 1.0.

## 0.1.0

### Minor Changes

- First release. Blurs or replaces the camera's background with MediaPipe's
  selfie segmentation, in a background thread: the page stays responsive.
  Its images, Foundry's backgrounds or the player's own; Standard or High
  quality. The camera is never sent without it. A player's background from
  LiveKit AVClient comes along once.

### Patch Changes

- Updated dependencies
  - @modular-av/api@0.1.0
