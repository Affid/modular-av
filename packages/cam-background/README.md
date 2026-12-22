# Modular A/V: Camera background

<a href="https://github.com/Affid/modular-av/tree/stats">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Affid/modular-av/stats/badge-modular-av-cam-background-dark.svg">
  <img alt="Downloads so far, updated daily" src="https://raw.githubusercontent.com/Affid/modular-av/stats/badge-modular-av-cam-background-light.svg">
</picture>
</a>

Blurs or replaces your camera's background in your browser, with
MediaPipe's selfie segmentation. Turn it on in the voice panel or the
voice and video settings ("Camera background"). Requires `modular-av`,
and Chrome, Edge or another Chromium browser.

| As it is                                                                                 | Blur                                                                                | Replace                                                                                                |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| ![A player's camera with the room behind them](../../docs/images/cam-background-off.png) | ![The same camera with the room blurred](../../docs/images/cam-background-blur.png) | ![The same camera with a bookshelf in place of the room](../../docs/images/cam-background-replace.png) |

- **Blur**, with a strength from light to strong.
- **Replace**, with an image from the GM's gallery (at first this module's
  own and Foundry's backgrounds) or with images of your own: from your
  computer, from Foundry's files if you may browse them, or by address.
  Files from your computer, and their names, stay in this browser: they
  are never uploaded, other people see them only behind you on camera,
  and they aren't on your other devices or in other worlds. Someone who
  uses the same browser, or another module, could still find them. An
  address you use is saved in the world, where others can read it.
  An image on another server is loaded
  by your browser from that server, which needs to allow it.
- **Quality**: Standard (the default) or High, which is cleaner around
  hair and takes a little more of your graphics card. High needs graphics
  acceleration in your browser; without it Standard is used.

**The GM's gallery** decides what players pick from. A GM opens it with
"Background gallery…" in the voice and video settings (Video) or in
Foundry's module settings. Add a folder of images and it becomes a group,
hidden until you show it; show or hide whole groups and single images,
the module's own included. Players need no permission to browse files.
"Players can use their own images" in the same window takes away the
buttons that add files and addresses, and the player's own images from
their list; one in use stays until they pick another. It is a rule for
the windows, not a lock.
Hiding an image doesn't take it from a player who is using it. The gallery
belongs to the world. Hiding only keeps things off the players' list:
someone who looks in the browser's console can still find the names and
addresses of hidden groups and images, so keep real secrets out of them.

It runs in a background thread of your browser and its graphics card:
your page stays as responsive as without it. Its files come with the
module; your video goes nowhere for it.

**Your camera is never sent without it.** While it starts, if it stops
(a hidden tab may pause it) or if it can't run, your camera is kept off
and the dock says why. Turn the effect off to send your camera as it is.

## Inside this package

For someone reading the code. How the modules fit together is in
[docs/ARCHITECTURE.md](../../docs/ARCHITECTURE.md).

- **What it adds**: one video effect, registered with the core inside
  the `modularAV.register` hook, and its controls as a contribution (the
  dock and the settings window draw them).
- **How it works**: the page hands each camera frame to a web worker
  (`src/worker/`), which runs MediaPipe's segmentation and draws the
  result with WebGL (`src/pipeline/`). `src/host.ts` starts the worker
  and watches that it stays alive; when it doesn't, the core keeps the
  camera off.
- **The gallery** (`src/gallery/`): a world setting that a GM's window
  writes and every player's list reads. The window loads when a GM first
  opens it.
- **A player's own images** (`src/own/`): kept in the browser's IndexedDB,
  made no larger than 1920 pixels when added. The image setting holds
  only "own:" and an id.
- **Code**: about 4,980 lines in 44 files. The entry file is held under
  23.5 KB and the worker under 240 KB; the worker loads only when a player
  turns the effect on.
- **Third-party code**: `@mediapipe/tasks-vision` 1.1.1 (Apache-2.0),
  bundled into the worker, with its WebAssembly runtime copied from the
  npm package at build time. Two of MediaPipe's selfie models are
  downloaded at build time from Google's model storage and checked
  against fixed SHA-256 hashes (`package.json`, `modularAV.downloads`).
  All of it ships in the module's zip.
- **Network**: none of its own at run time. If a player chooses a
  background image by address, their browser loads that
  image; likewise the pictures of a gallery folder kept on S3.
  **Storage**: the player's choices, through the core's settings, and the
  GM's gallery and rule, world settings; a player's own images, in the
  browser's IndexedDB.
- **Tests**: 12 unit test files (`pnpm vitest run
packages/cam-background`) and 5 in a real browser (`pnpm playwright
test packages/cam-background`). They include the shared video effect
  contract from `@modular-av/testing`, and a benchmark (`pnpm
bench:camera`).

## Licence

MIT. Its worker bundles `@mediapipe/tasks-vision` (Apache-2.0) and the
module serves MediaPipe's WebAssembly runtime and selfie models; see
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). The images in
`backgrounds/` were drawn for it.
