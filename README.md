# Modular A/V download counts

Written once a day by the Download counts workflow (`.github/workflows/stats.yml` on `main`). Last snapshot: Dec 26, 2026. Do not edit by hand: the next run replaces this file, the charts and the badges.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Affid/modular-av/stats/card-dark.svg">
  <img alt="Downloads so far, by group" src="https://raw.githubusercontent.com/Affid/modular-av/stats/card-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Affid/modular-av/stats/downloads-dark.svg">
  <img alt="Downloads so far, day by day" src="https://raw.githubusercontent.com/Affid/modular-av/stats/downloads-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Affid/modular-av/stats/modules-dark.svg">
  <img alt="Downloads so far, by module" src="https://raw.githubusercontent.com/Affid/modular-av/stats/modules-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Affid/modular-av/stats/traffic-dark.svg">
  <img alt="Repository visitors per day" src="https://raw.githubusercontent.com/Affid/modular-av/stats/traffic-light.svg">
</picture>

## Modules

| Module | Group | Downloads so far | Change | Latest release |
| --- | --- | ---: | --- | --- |
| Core | Core | 379 | +53 in 7 days | 0.18.0: 34 |
| LiveKit | Services | 264 | +39 in 7 days | 0.18.0: 25 |
| P2P | Services | 192 | +31 in 7 days | 0.18.0: 19 |
| Jitsi | Services | 122 | +20 in 7 days | 0.18.0: 12 |
| Krisp for LiveKit Cloud | Services | 108 | +24 in 7 days | 0.18.0: 15 |
| Dock | Dock | 343 | +52 in 7 days | 0.18.0: 35 |
| Vines theme | Dock | 102 | +5 in 7 days | 0.18.0: 3 |
| Scrolls theme | Dock | 18 | +7 in 7 days | 0.18.0: 3 |
| Hides theme | Dock | 14 | +4 in 7 days | 0.18.0: 2 |
| Plates theme | Dock | 14 | +4 in 7 days | 0.18.0: 2 |
| Mirrors theme | Dock | 14 | +5 in 7 days | 0.18.0: 2 |
| Strongbox theme | Dock | 14 | +4 in 7 days | 0.18.0: 2 |
| Spaceship theme | Dock | 11 | +5 in 7 days | 0.18.0: 2 |
| Noise cancellation | Sound & camera | 224 | +31 in 7 days | 0.18.0: 20 |
| Camera background | Sound & camera | 211 | +34 in 7 days | 0.18.0: 23 |
| Audio mixer | Sound & camera | 146 | +32 in 7 days | 0.18.0: 18 |
| Echo | Sound & camera | 108 | +27 in 7 days | 0.18.0: 14 |
| Reverb | Sound & camera | 107 | +26 in 7 days | 0.18.0: 14 |
| Mic boost | Sound & camera | 101 | +26 in 7 days | 0.18.0: 15 |
| Radio | Sound & camera | 101 | +28 in 7 days | 0.18.0: 16 |
| EQ | Sound & camera | 91 | +23 in 7 days | 0.18.0: 15 |
| Starter set | Starter set | 83 | +9 in 7 days | 0.18.0: 7 |

## What is counted

Each module's count is the downloads of its zip over all its releases: Foundry installing or updating it. An update of the whole set downloads every installed module again, so these are downloads, not people.

- **Core**: Foundry installing or updating the core. Every other module requires it, so this is the closest count of how many setups there are, updates included.
- **Services**: The modules that carry the call: LiveKit, P2P, Jitsi, and Krisp for LiveKit Cloud.
- **Dock**: The camera dock and its themes.
- **Sound & camera**: Noise cancellation, the camera background, the audio mixer and the sound effects.
- **Starter set**: Installs through the quick start. Each one also downloads the core, the dock, LiveKit and noise cancellation, which count under those modules, so it isn't on the card.
- **Manifest lookups** (`module.json` in each release, in the table of files only): Foundry and foundryvtt.com reading a release's manifest, mostly for the modules listed there. These are lookups, not installs.
- **Not counted**: the `dev` prerelease, which is rebuilt with every development build, so its counts start over. Manifest URLs on the `manifests` branch have no counter either; the zip download that follows them is counted.

<details>
<summary>Every release file</summary>

| Release | File | Downloads |
| --- | --- | ---: |
| dev | modular-av-dock.json | 3 |
| dev | modular-av-dock.zip | 2 |
| dev | modular-av-livekit-krisp.json | 3 |
| dev | modular-av-livekit-krisp.zip | 2 |
| dev | modular-av-livekit.json | 1 |
| dev | modular-av-livekit.zip | 1 |
| dev | modular-av.json | 1 |
| dev | modular-av.zip | 1 |
| modular-av-audio-boost-v0.12.0 | modular-av-audio-boost.zip | 2 |
| modular-av-audio-boost-v0.12.0 | module.json | 1 |
| modular-av-audio-boost-v0.13.0 | modular-av-audio-boost.zip | 1 |
| modular-av-audio-boost-v0.13.0 | module.json | 2 |
| modular-av-audio-boost-v0.13.1 | modular-av-audio-boost.zip | 1 |
| modular-av-audio-boost-v0.13.1 | module.json | 2 |
| modular-av-audio-boost-v0.13.2 | modular-av-audio-boost.zip | 8 |
| modular-av-audio-boost-v0.13.2 | module.json | 4 |
| modular-av-audio-boost-v0.14.0 | modular-av-audio-boost.zip | 1 |
| modular-av-audio-boost-v0.14.0 | module.json | 7 |
| modular-av-audio-boost-v0.14.1 | modular-av-audio-boost.zip | 3 |
| modular-av-audio-boost-v0.14.1 | module.json | 8 |
| modular-av-audio-boost-v0.15.0 | modular-av-audio-boost.zip | 5 |
| modular-av-audio-boost-v0.15.0 | module.json | 21 |
| modular-av-audio-boost-v0.16.0 | modular-av-audio-boost.zip | 20 |
| modular-av-audio-boost-v0.16.0 | module.json | 234 |
| modular-av-audio-boost-v0.16.1 | modular-av-audio-boost.zip | 39 |
| modular-av-audio-boost-v0.16.1 | module.json | 729 |
| modular-av-audio-boost-v0.17.0 | modular-av-audio-boost.zip | 6 |
| modular-av-audio-boost-v0.17.0 | module.json | 5 |
| modular-av-audio-boost-v0.18.0 | modular-av-audio-boost.zip | 15 |
| modular-av-audio-boost-v0.18.0 | module.json | 108 |
| modular-av-audio-echo-v0.10.0 | modular-av-audio-echo.zip | 2 |
| modular-av-audio-echo-v0.10.0 | module.json | 1 |
| modular-av-audio-echo-v0.10.1 | modular-av-audio-echo.zip | 2 |
| modular-av-audio-echo-v0.10.1 | module.json | 1 |
| modular-av-audio-echo-v0.11.0 | modular-av-audio-echo.zip | 3 |
| modular-av-audio-echo-v0.11.0 | module.json | 1 |
| modular-av-audio-echo-v0.12.0 | modular-av-audio-echo.zip | 3 |
| modular-av-audio-echo-v0.12.0 | module.json | 1 |
| modular-av-audio-echo-v0.13.0 | modular-av-audio-echo.zip | 1 |
| modular-av-audio-echo-v0.13.0 | module.json | 2 |
| modular-av-audio-echo-v0.13.1 | modular-av-audio-echo.zip | 1 |
| modular-av-audio-echo-v0.13.1 | module.json | 2 |
| modular-av-audio-echo-v0.13.2 | modular-av-audio-echo.zip | 3 |
| modular-av-audio-echo-v0.13.2 | module.json | 4 |
| modular-av-audio-echo-v0.14.0 | modular-av-audio-echo.zip | 1 |
| modular-av-audio-echo-v0.14.0 | module.json | 7 |
| modular-av-audio-echo-v0.14.1 | modular-av-audio-echo.zip | 3 |
| modular-av-audio-echo-v0.14.1 | module.json | 6 |
| modular-av-audio-echo-v0.15.0 | modular-av-audio-echo.zip | 5 |
| modular-av-audio-echo-v0.15.0 | module.json | 26 |
| modular-av-audio-echo-v0.16.0 | modular-av-audio-echo.zip | 23 |
| modular-av-audio-echo-v0.16.0 | module.json | 934 |
| modular-av-audio-echo-v0.16.1 | modular-av-audio-echo.zip | 40 |
| modular-av-audio-echo-v0.16.1 | module.json | 23 |
| modular-av-audio-echo-v0.17.0 | modular-av-audio-echo.zip | 7 |
| modular-av-audio-echo-v0.17.0 | module.json | 5 |
| modular-av-audio-echo-v0.18.0 | modular-av-audio-echo.zip | 14 |
| modular-av-audio-echo-v0.18.0 | module.json | 109 |
| modular-av-audio-eq-v0.10.0 | modular-av-audio-eq.zip | 1 |
| modular-av-audio-eq-v0.10.0 | module.json | 1 |
| modular-av-audio-eq-v0.10.1 | modular-av-audio-eq.zip | 2 |
| modular-av-audio-eq-v0.10.1 | module.json | 1 |
| modular-av-audio-eq-v0.11.0 | modular-av-audio-eq.zip | 2 |
| modular-av-audio-eq-v0.11.0 | module.json | 1 |
| modular-av-audio-eq-v0.12.0 | modular-av-audio-eq.zip | 1 |
| modular-av-audio-eq-v0.12.0 | module.json | 1 |
| modular-av-audio-eq-v0.13.0 | modular-av-audio-eq.zip | 1 |
| modular-av-audio-eq-v0.13.0 | module.json | 2 |
| modular-av-audio-eq-v0.13.1 | modular-av-audio-eq.zip | 1 |
| modular-av-audio-eq-v0.13.1 | module.json | 2 |
| modular-av-audio-eq-v0.13.2 | modular-av-audio-eq.zip | 3 |
| modular-av-audio-eq-v0.13.2 | module.json | 4 |
| modular-av-audio-eq-v0.14.0 | modular-av-audio-eq.zip | 1 |
| modular-av-audio-eq-v0.14.0 | module.json | 7 |
| modular-av-audio-eq-v0.14.1 | modular-av-audio-eq.zip | 1 |
| modular-av-audio-eq-v0.14.1 | module.json | 8 |
| modular-av-audio-eq-v0.15.0 | modular-av-audio-eq.zip | 3 |
| modular-av-audio-eq-v0.15.0 | module.json | 22 |
| modular-av-audio-eq-v0.16.0 | modular-av-audio-eq.zip | 19 |
| modular-av-audio-eq-v0.16.0 | module.json | 235 |
| modular-av-audio-eq-v0.16.1 | modular-av-audio-eq.zip | 36 |
| modular-av-audio-eq-v0.16.1 | module.json | 725 |
| modular-av-audio-eq-v0.17.0 | modular-av-audio-eq.zip | 5 |
| modular-av-audio-eq-v0.17.0 | module.json | 5 |
| modular-av-audio-eq-v0.18.0 | modular-av-audio-eq.zip | 15 |
| modular-av-audio-eq-v0.18.0 | module.json | 109 |
| modular-av-audio-mixer-v0.10.0 | modular-av-audio-mixer.zip | 2 |
| modular-av-audio-mixer-v0.10.0 | module.json | 1 |
| modular-av-audio-mixer-v0.10.1 | modular-av-audio-mixer.zip | 3 |
| modular-av-audio-mixer-v0.10.1 | module.json | 1 |
| modular-av-audio-mixer-v0.11.0 | modular-av-audio-mixer.zip | 4 |
| modular-av-audio-mixer-v0.11.0 | module.json | 1 |
| modular-av-audio-mixer-v0.12.0 | modular-av-audio-mixer.zip | 3 |
| modular-av-audio-mixer-v0.12.0 | module.json | 2 |
| modular-av-audio-mixer-v0.13.0 | modular-av-audio-mixer.zip | 1 |
| modular-av-audio-mixer-v0.13.0 | module.json | 3 |
| modular-av-audio-mixer-v0.13.1 | modular-av-audio-mixer.zip | 1 |
| modular-av-audio-mixer-v0.13.1 | module.json | 3 |
| modular-av-audio-mixer-v0.13.2 | modular-av-audio-mixer.zip | 6 |
| modular-av-audio-mixer-v0.13.2 | module.json | 5 |
| modular-av-audio-mixer-v0.14.0 | modular-av-audio-mixer.zip | 1 |
| modular-av-audio-mixer-v0.14.0 | module.json | 8 |
| modular-av-audio-mixer-v0.14.1 | modular-av-audio-mixer.zip | 6 |
| modular-av-audio-mixer-v0.14.1 | module.json | 27 |
| modular-av-audio-mixer-v0.15.0 | modular-av-audio-mixer.zip | 9 |
| modular-av-audio-mixer-v0.15.0 | module.json | 39 |
| modular-av-audio-mixer-v0.16.0 | modular-av-audio-mixer.zip | 26 |
| modular-av-audio-mixer-v0.16.0 | module.json | 231 |
| modular-av-audio-mixer-v0.16.1 | modular-av-audio-mixer.zip | 59 |
| modular-av-audio-mixer-v0.16.1 | module.json | 719 |
| modular-av-audio-mixer-v0.17.0 | modular-av-audio-mixer.zip | 7 |
| modular-av-audio-mixer-v0.17.0 | module.json | 5 |
| modular-av-audio-mixer-v0.18.0 | modular-av-audio-mixer.zip | 18 |
| modular-av-audio-mixer-v0.18.0 | module.json | 107 |
| modular-av-audio-radio-v0.11.0 | modular-av-audio-radio.zip | 3 |
| modular-av-audio-radio-v0.11.0 | module.json | 1 |
| modular-av-audio-radio-v0.12.0 | modular-av-audio-radio.zip | 3 |
| modular-av-audio-radio-v0.12.0 | module.json | 1 |
| modular-av-audio-radio-v0.13.0 | modular-av-audio-radio.zip | 1 |
| modular-av-audio-radio-v0.13.0 | module.json | 2 |
| modular-av-audio-radio-v0.13.1 | modular-av-audio-radio.zip | 1 |
| modular-av-audio-radio-v0.13.1 | module.json | 2 |
| modular-av-audio-radio-v0.13.2 | modular-av-audio-radio.zip | 3 |
| modular-av-audio-radio-v0.13.2 | module.json | 4 |
| modular-av-audio-radio-v0.14.0 | modular-av-audio-radio.zip | 1 |
| modular-av-audio-radio-v0.14.0 | module.json | 7 |
| modular-av-audio-radio-v0.14.1 | modular-av-audio-radio.zip | 3 |
| modular-av-audio-radio-v0.14.1 | module.json | 7 |
| modular-av-audio-radio-v0.15.0 | modular-av-audio-radio.zip | 4 |
| modular-av-audio-radio-v0.15.0 | module.json | 26 |
| modular-av-audio-radio-v0.16.0 | modular-av-audio-radio.zip | 18 |
| modular-av-audio-radio-v0.16.0 | module.json | 234 |
| modular-av-audio-radio-v0.16.1 | modular-av-audio-radio.zip | 41 |
| modular-av-audio-radio-v0.16.1 | module.json | 723 |
| modular-av-audio-radio-v0.17.0 | modular-av-audio-radio.zip | 7 |
| modular-av-audio-radio-v0.17.0 | module.json | 5 |
| modular-av-audio-radio-v0.18.0 | modular-av-audio-radio.zip | 16 |
| modular-av-audio-radio-v0.18.0 | module.json | 107 |
| modular-av-audio-reverb-v0.10.0 | modular-av-audio-reverb.zip | 2 |
| modular-av-audio-reverb-v0.10.0 | module.json | 1 |
| modular-av-audio-reverb-v0.10.1 | modular-av-audio-reverb.zip | 3 |
| modular-av-audio-reverb-v0.10.1 | module.json | 1 |
| modular-av-audio-reverb-v0.11.0 | modular-av-audio-reverb.zip | 3 |
| modular-av-audio-reverb-v0.11.0 | module.json | 1 |
| modular-av-audio-reverb-v0.12.0 | modular-av-audio-reverb.zip | 3 |
| modular-av-audio-reverb-v0.12.0 | module.json | 1 |
| modular-av-audio-reverb-v0.13.0 | modular-av-audio-reverb.zip | 1 |
| modular-av-audio-reverb-v0.13.0 | module.json | 2 |
| modular-av-audio-reverb-v0.13.1 | modular-av-audio-reverb.zip | 1 |
| modular-av-audio-reverb-v0.13.1 | module.json | 2 |
| modular-av-audio-reverb-v0.13.2 | modular-av-audio-reverb.zip | 4 |
| modular-av-audio-reverb-v0.13.2 | module.json | 4 |
| modular-av-audio-reverb-v0.14.0 | modular-av-audio-reverb.zip | 1 |
| modular-av-audio-reverb-v0.14.0 | module.json | 7 |
| modular-av-audio-reverb-v0.14.1 | modular-av-audio-reverb.zip | 4 |
| modular-av-audio-reverb-v0.14.1 | module.json | 6 |
| modular-av-audio-reverb-v0.15.0 | modular-av-audio-reverb.zip | 5 |
| modular-av-audio-reverb-v0.15.0 | module.json | 25 |
| modular-av-audio-reverb-v0.16.0 | modular-av-audio-reverb.zip | 22 |
| modular-av-audio-reverb-v0.16.0 | module.json | 234 |
| modular-av-audio-reverb-v0.16.1 | modular-av-audio-reverb.zip | 37 |
| modular-av-audio-reverb-v0.16.1 | module.json | 730 |
| modular-av-audio-reverb-v0.17.0 | modular-av-audio-reverb.zip | 7 |
| modular-av-audio-reverb-v0.17.0 | module.json | 5 |
| modular-av-audio-reverb-v0.18.0 | modular-av-audio-reverb.zip | 14 |
| modular-av-audio-reverb-v0.18.0 | module.json | 107 |
| modular-av-cam-background-v0.1.0 | modular-av-cam-background.zip | 2 |
| modular-av-cam-background-v0.1.0 | module.json | 1 |
| modular-av-cam-background-v0.10.0 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.10.0 | module.json | 1 |
| modular-av-cam-background-v0.10.1 | modular-av-cam-background.zip | 4 |
| modular-av-cam-background-v0.10.1 | module.json | 2 |
| modular-av-cam-background-v0.11.0 | modular-av-cam-background.zip | 8 |
| modular-av-cam-background-v0.11.0 | module.json | 1 |
| modular-av-cam-background-v0.12.0 | modular-av-cam-background.zip | 6 |
| modular-av-cam-background-v0.12.0 | module.json | 2 |
| modular-av-cam-background-v0.13.0 | modular-av-cam-background.zip | 1 |
| modular-av-cam-background-v0.13.0 | module.json | 4 |
| modular-av-cam-background-v0.13.1 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.13.1 | module.json | 4 |
| modular-av-cam-background-v0.13.2 | modular-av-cam-background.zip | 12 |
| modular-av-cam-background-v0.13.2 | module.json | 13 |
| modular-av-cam-background-v0.14.0 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.14.0 | module.json | 8 |
| modular-av-cam-background-v0.14.1 | modular-av-cam-background.zip | 11 |
| modular-av-cam-background-v0.14.1 | module.json | 51 |
| modular-av-cam-background-v0.15.0 | modular-av-cam-background.zip | 12 |
| modular-av-cam-background-v0.15.0 | module.json | 40 |
| modular-av-cam-background-v0.16.0 | modular-av-cam-background.zip | 26 |
| modular-av-cam-background-v0.16.0 | module.json | 234 |
| modular-av-cam-background-v0.16.1 | modular-av-cam-background.zip | 55 |
| modular-av-cam-background-v0.16.1 | module.json | 735 |
| modular-av-cam-background-v0.17.0 | modular-av-cam-background.zip | 6 |
| modular-av-cam-background-v0.17.0 | module.json | 5 |
| modular-av-cam-background-v0.18.0 | modular-av-cam-background.zip | 23 |
| modular-av-cam-background-v0.18.0 | module.json | 109 |
| modular-av-cam-background-v0.2.0 | modular-av-cam-background.zip | 2 |
| modular-av-cam-background-v0.2.0 | module.json | 1 |
| modular-av-cam-background-v0.3.0 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.3.0 | module.json | 1 |
| modular-av-cam-background-v0.3.1 | modular-av-cam-background.zip | 2 |
| modular-av-cam-background-v0.3.1 | module.json | 1 |
| modular-av-cam-background-v0.4.0 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.4.0 | module.json | 1 |
| modular-av-cam-background-v0.5.0 | modular-av-cam-background.zip | 2 |
| modular-av-cam-background-v0.5.0 | module.json | 2 |
| modular-av-cam-background-v0.6.0 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.6.0 | module.json | 2 |
| modular-av-cam-background-v0.7.0 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.7.0 | module.json | 2 |
| modular-av-cam-background-v0.8.0 | modular-av-cam-background.zip | 4 |
| modular-av-cam-background-v0.8.0 | module.json | 2 |
| modular-av-cam-background-v0.8.1 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.8.1 | module.json | 2 |
| modular-av-cam-background-v0.8.2 | modular-av-cam-background.zip | 2 |
| modular-av-cam-background-v0.8.2 | module.json | 2 |
| modular-av-cam-background-v0.9.0 | modular-av-cam-background.zip | 3 |
| modular-av-cam-background-v0.9.0 | module.json | 2 |
| modular-av-cam-background-v0.9.1 | modular-av-cam-background.zip | 6 |
| modular-av-cam-background-v0.9.1 | module.json | 2 |
| modular-av-dock-hides-v0.16.0 | modular-av-dock-hides.zip | 4 |
| modular-av-dock-hides-v0.16.0 | module.json | 1 |
| modular-av-dock-hides-v0.16.1 | modular-av-dock-hides.zip | 6 |
| modular-av-dock-hides-v0.16.1 | module.json | 1 |
| modular-av-dock-hides-v0.17.0 | modular-av-dock-hides.zip | 2 |
| modular-av-dock-hides-v0.17.0 | module.json | 1 |
| modular-av-dock-hides-v0.18.0 | modular-av-dock-hides.zip | 2 |
| modular-av-dock-hides-v0.18.0 | module.json | 1 |
| modular-av-dock-mirrors-v0.16.0 | modular-av-dock-mirrors.zip | 4 |
| modular-av-dock-mirrors-v0.16.0 | module.json | 1 |
| modular-av-dock-mirrors-v0.16.1 | modular-av-dock-mirrors.zip | 6 |
| modular-av-dock-mirrors-v0.16.1 | module.json | 1 |
| modular-av-dock-mirrors-v0.17.0 | modular-av-dock-mirrors.zip | 2 |
| modular-av-dock-mirrors-v0.17.0 | module.json | 1 |
| modular-av-dock-mirrors-v0.18.0 | modular-av-dock-mirrors.zip | 2 |
| modular-av-dock-mirrors-v0.18.0 | module.json | 1 |
| modular-av-dock-plates-v0.16.0 | modular-av-dock-plates.zip | 5 |
| modular-av-dock-plates-v0.16.0 | module.json | 1 |
| modular-av-dock-plates-v0.16.1 | modular-av-dock-plates.zip | 5 |
| modular-av-dock-plates-v0.16.1 | module.json | 1 |
| modular-av-dock-plates-v0.17.0 | modular-av-dock-plates.zip | 2 |
| modular-av-dock-plates-v0.17.0 | module.json | 1 |
| modular-av-dock-plates-v0.18.0 | modular-av-dock-plates.zip | 2 |
| modular-av-dock-plates-v0.18.0 | module.json | 1 |
| modular-av-dock-scrolls-v0.16.0 | modular-av-dock-scrolls.zip | 4 |
| modular-av-dock-scrolls-v0.16.0 | module.json | 1 |
| modular-av-dock-scrolls-v0.16.1 | modular-av-dock-scrolls.zip | 8 |
| modular-av-dock-scrolls-v0.16.1 | module.json | 1 |
| modular-av-dock-scrolls-v0.17.0 | modular-av-dock-scrolls.zip | 3 |
| modular-av-dock-scrolls-v0.17.0 | module.json | 2 |
| modular-av-dock-scrolls-v0.18.0 | modular-av-dock-scrolls.zip | 3 |
| modular-av-dock-scrolls-v0.18.0 | module.json | 1 |
| modular-av-dock-spaceship-v0.16.0 | modular-av-dock-spaceship.zip | 2 |
| modular-av-dock-spaceship-v0.16.0 | module.json | 1 |
| modular-av-dock-spaceship-v0.16.1 | modular-av-dock-spaceship.zip | 5 |
| modular-av-dock-spaceship-v0.16.1 | module.json | 1 |
| modular-av-dock-spaceship-v0.17.0 | modular-av-dock-spaceship.zip | 2 |
| modular-av-dock-spaceship-v0.17.0 | module.json | 1 |
| modular-av-dock-spaceship-v0.18.0 | modular-av-dock-spaceship.zip | 2 |
| modular-av-dock-spaceship-v0.18.0 | module.json | 1 |
| modular-av-dock-strongbox-v0.16.0 | modular-av-dock-strongbox.zip | 4 |
| modular-av-dock-strongbox-v0.16.0 | module.json | 1 |
| modular-av-dock-strongbox-v0.16.1 | modular-av-dock-strongbox.zip | 6 |
| modular-av-dock-strongbox-v0.16.1 | module.json | 2 |
| modular-av-dock-strongbox-v0.17.0 | modular-av-dock-strongbox.zip | 2 |
| modular-av-dock-strongbox-v0.17.0 | module.json | 1 |
| modular-av-dock-strongbox-v0.18.0 | modular-av-dock-strongbox.zip | 2 |
| modular-av-dock-strongbox-v0.18.0 | module.json | 1 |
| modular-av-dock-v0.1.0 | modular-av-dock.zip | 2 |
| modular-av-dock-v0.1.0 | module.json | 1 |
| modular-av-dock-v0.10.0 | modular-av-dock.zip | 3 |
| modular-av-dock-v0.10.0 | module.json | 2 |
| modular-av-dock-v0.10.1 | modular-av-dock.zip | 3 |
| modular-av-dock-v0.10.1 | module.json | 2 |
| modular-av-dock-v0.11.0 | modular-av-dock.zip | 12 |
| modular-av-dock-v0.11.0 | module.json | 2 |
| modular-av-dock-v0.12.0 | modular-av-dock.zip | 18 |
| modular-av-dock-v0.12.0 | module.json | 4 |
| modular-av-dock-v0.13.0 | modular-av-dock.zip | 1 |
| modular-av-dock-v0.13.0 | module.json | 6 |
| modular-av-dock-v0.13.1 | modular-av-dock.zip | 8 |
| modular-av-dock-v0.13.1 | module.json | 6 |
| modular-av-dock-v0.13.2 | modular-av-dock.zip | 23 |
| modular-av-dock-v0.13.2 | module.json | 15 |
| modular-av-dock-v0.14.0 | modular-av-dock.zip | 7 |
| modular-av-dock-v0.14.0 | module.json | 16 |
| modular-av-dock-v0.14.1 | modular-av-dock.zip | 20 |
| modular-av-dock-v0.14.1 | module.json | 62 |
| modular-av-dock-v0.15.0 | modular-av-dock.zip | 17 |
| modular-av-dock-v0.15.0 | module.json | 41 |
| modular-av-dock-v0.16.0 | modular-av-dock.zip | 44 |
| modular-av-dock-v0.16.0 | module.json | 231 |
| modular-av-dock-v0.16.1 | modular-av-dock.zip | 97 |
| modular-av-dock-v0.16.1 | module.json | 723 |
| modular-av-dock-v0.17.0 | modular-av-dock.zip | 9 |
| modular-av-dock-v0.17.0 | module.json | 5 |
| modular-av-dock-v0.18.0 | modular-av-dock.zip | 35 |
| modular-av-dock-v0.18.0 | module.json | 106 |
| modular-av-dock-v0.2.0 | modular-av-dock.zip | 2 |
| modular-av-dock-v0.2.0 | module.json | 1 |
| modular-av-dock-v0.3.0 | modular-av-dock.zip | 3 |
| modular-av-dock-v0.3.0 | module.json | 1 |
| modular-av-dock-v0.3.1 | modular-av-dock.zip | 2 |
| modular-av-dock-v0.3.1 | module.json | 1 |
| modular-av-dock-v0.4.0 | modular-av-dock.zip | 4 |
| modular-av-dock-v0.4.0 | module.json | 1 |
| modular-av-dock-v0.5.0 | modular-av-dock.zip | 3 |
| modular-av-dock-v0.5.0 | module.json | 2 |
| modular-av-dock-v0.6.0 | modular-av-dock.zip | 4 |
| modular-av-dock-v0.6.0 | module.json | 2 |
| modular-av-dock-v0.7.0 | modular-av-dock.zip | 4 |
| modular-av-dock-v0.7.0 | module.json | 2 |
| modular-av-dock-v0.8.0 | modular-av-dock.zip | 4 |
| modular-av-dock-v0.8.0 | module.json | 2 |
| modular-av-dock-v0.8.1 | modular-av-dock.zip | 4 |
| modular-av-dock-v0.8.1 | module.json | 2 |
| modular-av-dock-v0.8.2 | modular-av-dock.zip | 3 |
| modular-av-dock-v0.8.2 | module.json | 2 |
| modular-av-dock-v0.9.0 | modular-av-dock.zip | 4 |
| modular-av-dock-v0.9.0 | module.json | 2 |
| modular-av-dock-v0.9.1 | modular-av-dock.zip | 7 |
| modular-av-dock-v0.9.1 | module.json | 2 |
| modular-av-dock-vines-v0.10.0 | modular-av-dock-vines.zip | 2 |
| modular-av-dock-vines-v0.10.0 | module.json | 1 |
| modular-av-dock-vines-v0.10.1 | modular-av-dock-vines.zip | 3 |
| modular-av-dock-vines-v0.10.1 | module.json | 1 |
| modular-av-dock-vines-v0.11.0 | modular-av-dock-vines.zip | 7 |
| modular-av-dock-vines-v0.11.0 | module.json | 2 |
| modular-av-dock-vines-v0.12.0 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.12.0 | module.json | 1 |
| modular-av-dock-vines-v0.13.0 | modular-av-dock-vines.zip | 1 |
| modular-av-dock-vines-v0.13.0 | module.json | 1 |
| modular-av-dock-vines-v0.13.1 | modular-av-dock-vines.zip | 1 |
| modular-av-dock-vines-v0.13.1 | module.json | 1 |
| modular-av-dock-vines-v0.13.2 | modular-av-dock-vines.zip | 5 |
| modular-av-dock-vines-v0.13.2 | module.json | 1 |
| modular-av-dock-vines-v0.14.0 | modular-av-dock-vines.zip | 1 |
| modular-av-dock-vines-v0.14.0 | module.json | 1 |
| modular-av-dock-vines-v0.14.1 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.14.1 | module.json | 1 |
| modular-av-dock-vines-v0.15.0 | modular-av-dock-vines.zip | 5 |
| modular-av-dock-vines-v0.15.0 | module.json | 1 |
| modular-av-dock-vines-v0.16.0 | modular-av-dock-vines.zip | 9 |
| modular-av-dock-vines-v0.16.0 | module.json | 1 |
| modular-av-dock-vines-v0.16.1 | modular-av-dock-vines.zip | 16 |
| modular-av-dock-vines-v0.16.1 | module.json | 1 |
| modular-av-dock-vines-v0.17.0 | modular-av-dock-vines.zip | 2 |
| modular-av-dock-vines-v0.17.0 | module.json | 1 |
| modular-av-dock-vines-v0.18.0 | modular-av-dock-vines.zip | 3 |
| modular-av-dock-vines-v0.18.0 | module.json | 1 |
| modular-av-dock-vines-v0.3.0 | modular-av-dock-vines.zip | 3 |
| modular-av-dock-vines-v0.3.0 | module.json | 1 |
| modular-av-dock-vines-v0.3.1 | modular-av-dock-vines.zip | 2 |
| modular-av-dock-vines-v0.3.1 | module.json | 1 |
| modular-av-dock-vines-v0.4.0 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.4.0 | module.json | 1 |
| modular-av-dock-vines-v0.5.0 | modular-av-dock-vines.zip | 3 |
| modular-av-dock-vines-v0.5.0 | module.json | 2 |
| modular-av-dock-vines-v0.6.0 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.6.0 | module.json | 2 |
| modular-av-dock-vines-v0.7.0 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.7.0 | module.json | 2 |
| modular-av-dock-vines-v0.8.0 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.8.0 | module.json | 3 |
| modular-av-dock-vines-v0.8.1 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.8.1 | module.json | 2 |
| modular-av-dock-vines-v0.8.2 | modular-av-dock-vines.zip | 3 |
| modular-av-dock-vines-v0.8.2 | module.json | 2 |
| modular-av-dock-vines-v0.9.0 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.9.0 | module.json | 2 |
| modular-av-dock-vines-v0.9.1 | modular-av-dock-vines.zip | 4 |
| modular-av-dock-vines-v0.9.1 | module.json | 2 |
| modular-av-jitsi-v0.10.0 | modular-av-jitsi.zip | 1 |
| modular-av-jitsi-v0.10.0 | module.json | 1 |
| modular-av-jitsi-v0.10.1 | modular-av-jitsi.zip | 2 |
| modular-av-jitsi-v0.10.1 | module.json | 1 |
| modular-av-jitsi-v0.11.0 | modular-av-jitsi.zip | 2 |
| modular-av-jitsi-v0.11.0 | module.json | 1 |
| modular-av-jitsi-v0.12.0 | modular-av-jitsi.zip | 2 |
| modular-av-jitsi-v0.12.0 | module.json | 2 |
| modular-av-jitsi-v0.13.0 | modular-av-jitsi.zip | 1 |
| modular-av-jitsi-v0.13.0 | module.json | 5 |
| modular-av-jitsi-v0.13.1 | modular-av-jitsi.zip | 1 |
| modular-av-jitsi-v0.13.1 | module.json | 5 |
| modular-av-jitsi-v0.13.2 | modular-av-jitsi.zip | 6 |
| modular-av-jitsi-v0.13.2 | module.json | 8 |
| modular-av-jitsi-v0.14.0 | modular-av-jitsi.zip | 1 |
| modular-av-jitsi-v0.14.0 | module.json | 8 |
| modular-av-jitsi-v0.14.1 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.14.1 | module.json | 7 |
| modular-av-jitsi-v0.15.0 | modular-av-jitsi.zip | 5 |
| modular-av-jitsi-v0.15.0 | module.json | 40 |
| modular-av-jitsi-v0.16.0 | modular-av-jitsi.zip | 15 |
| modular-av-jitsi-v0.16.0 | module.json | 229 |
| modular-av-jitsi-v0.16.1 | modular-av-jitsi.zip | 27 |
| modular-av-jitsi-v0.16.1 | module.json | 716 |
| modular-av-jitsi-v0.17.0 | modular-av-jitsi.zip | 5 |
| modular-av-jitsi-v0.17.0 | module.json | 5 |
| modular-av-jitsi-v0.18.0 | modular-av-jitsi.zip | 12 |
| modular-av-jitsi-v0.18.0 | module.json | 108 |
| modular-av-jitsi-v0.2.0 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.2.0 | module.json | 2 |
| modular-av-jitsi-v0.3.0 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.3.0 | module.json | 2 |
| modular-av-jitsi-v0.3.1 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.3.1 | module.json | 2 |
| modular-av-jitsi-v0.4.0 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.4.0 | module.json | 2 |
| modular-av-jitsi-v0.5.0 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.5.0 | module.json | 2 |
| modular-av-jitsi-v0.6.0 | modular-av-jitsi.zip | 4 |
| modular-av-jitsi-v0.6.0 | module.json | 2 |
| modular-av-jitsi-v0.7.0 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.7.0 | module.json | 2 |
| modular-av-jitsi-v0.8.0 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.8.0 | module.json | 2 |
| modular-av-jitsi-v0.8.1 | modular-av-jitsi.zip | 4 |
| modular-av-jitsi-v0.8.1 | module.json | 2 |
| modular-av-jitsi-v0.8.2 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.8.2 | module.json | 2 |
| modular-av-jitsi-v0.9.0 | modular-av-jitsi.zip | 4 |
| modular-av-jitsi-v0.9.0 | module.json | 3 |
| modular-av-jitsi-v0.9.1 | modular-av-jitsi.zip | 3 |
| modular-av-jitsi-v0.9.1 | module.json | 2 |
| modular-av-livekit-krisp-v0.13.1 | modular-av-livekit-krisp.zip | 2 |
| modular-av-livekit-krisp-v0.13.1 | module.json | 10 |
| modular-av-livekit-krisp-v0.13.2 | modular-av-livekit-krisp.zip | 11 |
| modular-av-livekit-krisp-v0.13.2 | module.json | 56 |
| modular-av-livekit-krisp-v0.14.0 | modular-av-livekit-krisp.zip | 3 |
| modular-av-livekit-krisp-v0.14.0 | module.json | 4 |
| modular-av-livekit-krisp-v0.14.1 | modular-av-livekit-krisp.zip | 9 |
| modular-av-livekit-krisp-v0.14.1 | module.json | 62 |
| modular-av-livekit-krisp-v0.15.0 | modular-av-livekit-krisp.zip | 8 |
| modular-av-livekit-krisp-v0.15.0 | module.json | 39 |
| modular-av-livekit-krisp-v0.16.0 | modular-av-livekit-krisp.zip | 15 |
| modular-av-livekit-krisp-v0.16.0 | module.json | 230 |
| modular-av-livekit-krisp-v0.16.1 | modular-av-livekit-krisp.zip | 40 |
| modular-av-livekit-krisp-v0.16.1 | module.json | 721 |
| modular-av-livekit-krisp-v0.17.0 | modular-av-livekit-krisp.zip | 5 |
| modular-av-livekit-krisp-v0.17.0 | module.json | 5 |
| modular-av-livekit-krisp-v0.18.0 | modular-av-livekit-krisp.zip | 15 |
| modular-av-livekit-krisp-v0.18.0 | module.json | 108 |
| modular-av-livekit-v0.1.0 | modular-av-livekit.zip | 2 |
| modular-av-livekit-v0.1.0 | module.json | 1 |
| modular-av-livekit-v0.10.0 | modular-av-livekit.zip | 3 |
| modular-av-livekit-v0.10.0 | module.json | 5 |
| modular-av-livekit-v0.10.1 | modular-av-livekit.zip | 3 |
| modular-av-livekit-v0.10.1 | module.json | 5 |
| modular-av-livekit-v0.11.0 | modular-av-livekit.zip | 10 |
| modular-av-livekit-v0.11.0 | module.json | 5 |
| modular-av-livekit-v0.12.0 | modular-av-livekit.zip | 8 |
| modular-av-livekit-v0.12.0 | module.json | 6 |
| modular-av-livekit-v0.13.0 | modular-av-livekit.zip | 1 |
| modular-av-livekit-v0.13.0 | module.json | 9 |
| modular-av-livekit-v0.13.1 | modular-av-livekit.zip | 9 |
| modular-av-livekit-v0.13.1 | module.json | 20 |
| modular-av-livekit-v0.13.2 | modular-av-livekit.zip | 15 |
| modular-av-livekit-v0.13.2 | module.json | 127 |
| modular-av-livekit-v0.14.0 | modular-av-livekit.zip | 5 |
| modular-av-livekit-v0.14.0 | module.json | 16 |
| modular-av-livekit-v0.14.1 | modular-av-livekit.zip | 14 |
| modular-av-livekit-v0.14.1 | module.json | 64 |
| modular-av-livekit-v0.15.0 | modular-av-livekit.zip | 12 |
| modular-av-livekit-v0.15.0 | module.json | 39 |
| modular-av-livekit-v0.16.0 | modular-av-livekit.zip | 31 |
| modular-av-livekit-v0.16.0 | module.json | 233 |
| modular-av-livekit-v0.16.1 | modular-av-livekit.zip | 72 |
| modular-av-livekit-v0.16.1 | module.json | 743 |
| modular-av-livekit-v0.17.0 | modular-av-livekit.zip | 6 |
| modular-av-livekit-v0.17.0 | module.json | 5 |
| modular-av-livekit-v0.18.0 | modular-av-livekit.zip | 25 |
| modular-av-livekit-v0.18.0 | module.json | 108 |
| modular-av-livekit-v0.2.0 | modular-av-livekit.zip | 3 |
| modular-av-livekit-v0.2.0 | module.json | 2 |
| modular-av-livekit-v0.3.0 | modular-av-livekit.zip | 4 |
| modular-av-livekit-v0.3.0 | module.json | 2 |
| modular-av-livekit-v0.3.1 | modular-av-livekit.zip | 3 |
| modular-av-livekit-v0.3.1 | module.json | 2 |
| modular-av-livekit-v0.4.0 | modular-av-livekit.zip | 4 |
| modular-av-livekit-v0.4.0 | module.json | 2 |
| modular-av-livekit-v0.5.0 | modular-av-livekit.zip | 3 |
| modular-av-livekit-v0.5.0 | module.json | 2 |
| modular-av-livekit-v0.6.0 | modular-av-livekit.zip | 5 |
| modular-av-livekit-v0.6.0 | module.json | 2 |
| modular-av-livekit-v0.7.0 | modular-av-livekit.zip | 4 |
| modular-av-livekit-v0.7.0 | module.json | 2 |
| modular-av-livekit-v0.8.0 | modular-av-livekit.zip | 4 |
| modular-av-livekit-v0.8.0 | module.json | 2 |
| modular-av-livekit-v0.8.1 | modular-av-livekit.zip | 4 |
| modular-av-livekit-v0.8.1 | module.json | 2 |
| modular-av-livekit-v0.8.2 | modular-av-livekit.zip | 3 |
| modular-av-livekit-v0.8.2 | module.json | 2 |
| modular-av-livekit-v0.9.0 | modular-av-livekit.zip | 4 |
| modular-av-livekit-v0.9.0 | module.json | 2 |
| modular-av-livekit-v0.9.1 | modular-av-livekit.zip | 7 |
| modular-av-livekit-v0.9.1 | module.json | 4 |
| modular-av-mic-denoise-v0.1.0 | modular-av-mic-denoise.zip | 2 |
| modular-av-mic-denoise-v0.1.0 | module.json | 1 |
| modular-av-mic-denoise-v0.10.0 | modular-av-mic-denoise.zip | 3 |
| modular-av-mic-denoise-v0.10.0 | module.json | 1 |
| modular-av-mic-denoise-v0.10.1 | modular-av-mic-denoise.zip | 3 |
| modular-av-mic-denoise-v0.10.1 | module.json | 1 |
| modular-av-mic-denoise-v0.11.0 | modular-av-mic-denoise.zip | 10 |
| modular-av-mic-denoise-v0.11.0 | module.json | 1 |
| modular-av-mic-denoise-v0.12.0 | modular-av-mic-denoise.zip | 6 |
| modular-av-mic-denoise-v0.12.0 | module.json | 3 |
| modular-av-mic-denoise-v0.13.0 | modular-av-mic-denoise.zip | 1 |
| modular-av-mic-denoise-v0.13.0 | module.json | 5 |
| modular-av-mic-denoise-v0.13.1 | modular-av-mic-denoise.zip | 3 |
| modular-av-mic-denoise-v0.13.1 | module.json | 5 |
| modular-av-mic-denoise-v0.13.2 | modular-av-mic-denoise.zip | 11 |
| modular-av-mic-denoise-v0.13.2 | module.json | 12 |
| modular-av-mic-denoise-v0.14.0 | modular-av-mic-denoise.zip | 3 |
| modular-av-mic-denoise-v0.14.0 | module.json | 8 |
| modular-av-mic-denoise-v0.14.1 | modular-av-mic-denoise.zip | 11 |
| modular-av-mic-denoise-v0.14.1 | module.json | 50 |
| modular-av-mic-denoise-v0.15.0 | modular-av-mic-denoise.zip | 10 |
| modular-av-mic-denoise-v0.15.0 | module.json | 39 |
| modular-av-mic-denoise-v0.16.0 | modular-av-mic-denoise.zip | 29 |
| modular-av-mic-denoise-v0.16.0 | module.json | 234 |
| modular-av-mic-denoise-v0.16.1 | modular-av-mic-denoise.zip | 58 |
| modular-av-mic-denoise-v0.16.1 | module.json | 732 |
| modular-av-mic-denoise-v0.17.0 | modular-av-mic-denoise.zip | 6 |
| modular-av-mic-denoise-v0.17.0 | module.json | 5 |
| modular-av-mic-denoise-v0.18.0 | modular-av-mic-denoise.zip | 20 |
| modular-av-mic-denoise-v0.18.0 | module.json | 109 |
| modular-av-mic-denoise-v0.2.0 | modular-av-mic-denoise.zip | 3 |
| modular-av-mic-denoise-v0.2.0 | module.json | 2 |
| modular-av-mic-denoise-v0.3.0 | modular-av-mic-denoise.zip | 4 |
| modular-av-mic-denoise-v0.3.0 | module.json | 2 |
| modular-av-mic-denoise-v0.3.1 | modular-av-mic-denoise.zip | 3 |
| modular-av-mic-denoise-v0.3.1 | module.json | 2 |
| modular-av-mic-denoise-v0.4.0 | modular-av-mic-denoise.zip | 4 |
| modular-av-mic-denoise-v0.4.0 | module.json | 2 |
| modular-av-mic-denoise-v0.5.0 | modular-av-mic-denoise.zip | 3 |
| modular-av-mic-denoise-v0.5.0 | module.json | 2 |
| modular-av-mic-denoise-v0.6.0 | modular-av-mic-denoise.zip | 4 |
| modular-av-mic-denoise-v0.6.0 | module.json | 2 |
| modular-av-mic-denoise-v0.7.0 | modular-av-mic-denoise.zip | 4 |
| modular-av-mic-denoise-v0.7.0 | module.json | 2 |
| modular-av-mic-denoise-v0.8.0 | modular-av-mic-denoise.zip | 4 |
| modular-av-mic-denoise-v0.8.0 | module.json | 2 |
| modular-av-mic-denoise-v0.8.1 | modular-av-mic-denoise.zip | 4 |
| modular-av-mic-denoise-v0.8.1 | module.json | 2 |
| modular-av-mic-denoise-v0.8.2 | modular-av-mic-denoise.zip | 3 |
| modular-av-mic-denoise-v0.8.2 | module.json | 2 |
| modular-av-mic-denoise-v0.9.0 | modular-av-mic-denoise.zip | 5 |
| modular-av-mic-denoise-v0.9.0 | module.json | 2 |
| modular-av-mic-denoise-v0.9.1 | modular-av-mic-denoise.zip | 7 |
| modular-av-mic-denoise-v0.9.1 | module.json | 2 |
| modular-av-p2p-v0.1.0 | modular-av-p2p.zip | 2 |
| modular-av-p2p-v0.1.0 | module.json | 1 |
| modular-av-p2p-v0.10.0 | modular-av-p2p.zip | 1 |
| modular-av-p2p-v0.10.0 | module.json | 1 |
| modular-av-p2p-v0.10.1 | modular-av-p2p.zip | 2 |
| modular-av-p2p-v0.10.1 | module.json | 1 |
| modular-av-p2p-v0.11.0 | modular-av-p2p.zip | 4 |
| modular-av-p2p-v0.11.0 | module.json | 1 |
| modular-av-p2p-v0.12.0 | modular-av-p2p.zip | 4 |
| modular-av-p2p-v0.12.0 | module.json | 3 |
| modular-av-p2p-v0.13.0 | modular-av-p2p.zip | 1 |
| modular-av-p2p-v0.13.0 | module.json | 5 |
| modular-av-p2p-v0.13.1 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.13.1 | module.json | 5 |
| modular-av-p2p-v0.13.2 | modular-av-p2p.zip | 11 |
| modular-av-p2p-v0.13.2 | module.json | 8 |
| modular-av-p2p-v0.14.0 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.14.0 | module.json | 8 |
| modular-av-p2p-v0.14.1 | modular-av-p2p.zip | 8 |
| modular-av-p2p-v0.14.1 | module.json | 27 |
| modular-av-p2p-v0.15.0 | modular-av-p2p.zip | 9 |
| modular-av-p2p-v0.15.0 | module.json | 42 |
| modular-av-p2p-v0.16.0 | modular-av-p2p.zip | 24 |
| modular-av-p2p-v0.16.0 | module.json | 231 |
| modular-av-p2p-v0.16.1 | modular-av-p2p.zip | 53 |
| modular-av-p2p-v0.16.1 | module.json | 723 |
| modular-av-p2p-v0.17.0 | modular-av-p2p.zip | 9 |
| modular-av-p2p-v0.17.0 | module.json | 5 |
| modular-av-p2p-v0.18.0 | modular-av-p2p.zip | 19 |
| modular-av-p2p-v0.18.0 | module.json | 105 |
| modular-av-p2p-v0.2.0 | modular-av-p2p.zip | 4 |
| modular-av-p2p-v0.2.0 | module.json | 3 |
| modular-av-p2p-v0.3.0 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.3.0 | module.json | 2 |
| modular-av-p2p-v0.3.1 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.3.1 | module.json | 2 |
| modular-av-p2p-v0.4.0 | modular-av-p2p.zip | 4 |
| modular-av-p2p-v0.4.0 | module.json | 2 |
| modular-av-p2p-v0.5.0 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.5.0 | module.json | 2 |
| modular-av-p2p-v0.6.0 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.6.0 | module.json | 2 |
| modular-av-p2p-v0.7.0 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.7.0 | module.json | 2 |
| modular-av-p2p-v0.8.0 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.8.0 | module.json | 2 |
| modular-av-p2p-v0.8.1 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.8.1 | module.json | 2 |
| modular-av-p2p-v0.8.2 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.8.2 | module.json | 2 |
| modular-av-p2p-v0.9.0 | modular-av-p2p.zip | 3 |
| modular-av-p2p-v0.9.0 | module.json | 2 |
| modular-av-p2p-v0.9.1 | modular-av-p2p.zip | 4 |
| modular-av-p2p-v0.9.1 | module.json | 2 |
| modular-av-starter-set-v0.10.0 | modular-av-starter-set.zip | 3 |
| modular-av-starter-set-v0.10.0 | module.json | 1 |
| modular-av-starter-set-v0.10.1 | modular-av-starter-set.zip | 3 |
| modular-av-starter-set-v0.10.1 | module.json | 1 |
| modular-av-starter-set-v0.11.0 | modular-av-starter-set.zip | 8 |
| modular-av-starter-set-v0.11.0 | module.json | 1 |
| modular-av-starter-set-v0.12.0 | modular-av-starter-set.zip | 5 |
| modular-av-starter-set-v0.12.0 | module.json | 1 |
| modular-av-starter-set-v0.13.0 | modular-av-starter-set.zip | 1 |
| modular-av-starter-set-v0.13.0 | module.json | 1 |
| modular-av-starter-set-v0.13.1 | modular-av-starter-set.zip | 3 |
| modular-av-starter-set-v0.13.1 | module.json | 1 |
| modular-av-starter-set-v0.13.2 | modular-av-starter-set.zip | 5 |
| modular-av-starter-set-v0.13.2 | module.json | 1 |
| modular-av-starter-set-v0.14.0 | modular-av-starter-set.zip | 2 |
| modular-av-starter-set-v0.14.0 | module.json | 1 |
| modular-av-starter-set-v0.14.1 | modular-av-starter-set.zip | 4 |
| modular-av-starter-set-v0.14.1 | module.json | 1 |
| modular-av-starter-set-v0.15.0 | modular-av-starter-set.zip | 5 |
| modular-av-starter-set-v0.15.0 | module.json | 1 |
| modular-av-starter-set-v0.16.0 | modular-av-starter-set.zip | 9 |
| modular-av-starter-set-v0.16.0 | module.json | 1 |
| modular-av-starter-set-v0.16.1 | modular-av-starter-set.zip | 13 |
| modular-av-starter-set-v0.16.1 | module.json | 3 |
| modular-av-starter-set-v0.17.0 | modular-av-starter-set.zip | 2 |
| modular-av-starter-set-v0.17.0 | module.json | 2 |
| modular-av-starter-set-v0.18.0 | modular-av-starter-set.zip | 7 |
| modular-av-starter-set-v0.18.0 | module.json | 1 |
| modular-av-starter-set-v0.9.0 | modular-av-starter-set.zip | 4 |
| modular-av-starter-set-v0.9.0 | module.json | 2 |
| modular-av-starter-set-v0.9.1 | modular-av-starter-set.zip | 9 |
| modular-av-starter-set-v0.9.1 | module.json | 4 |
| modular-av-v0.1.0 | modular-av.zip | 2 |
| modular-av-v0.1.0 | module.json | 1 |
| modular-av-v0.10.0 | modular-av.zip | 4 |
| modular-av-v0.10.0 | module.json | 7 |
| modular-av-v0.10.1 | modular-av.zip | 3 |
| modular-av-v0.10.1 | module.json | 11 |
| modular-av-v0.11.0 | modular-av.zip | 16 |
| modular-av-v0.11.0 | module.json | 92 |
| modular-av-v0.12.0 | modular-av.zip | 21 |
| modular-av-v0.12.0 | module.json | 17 |
| modular-av-v0.13.0 | modular-av.zip | 3 |
| modular-av-v0.13.0 | module.json | 7 |
| modular-av-v0.13.1 | modular-av.zip | 12 |
| modular-av-v0.13.1 | module.json | 35 |
| modular-av-v0.13.2 | modular-av.zip | 24 |
| modular-av-v0.13.2 | module.json | 135 |
| modular-av-v0.14.0 | modular-av.zip | 6 |
| modular-av-v0.14.0 | module.json | 16 |
| modular-av-v0.14.1 | modular-av.zip | 21 |
| modular-av-v0.14.1 | module.json | 61 |
| modular-av-v0.15.0 | modular-av.zip | 17 |
| modular-av-v0.15.0 | module.json | 39 |
| modular-av-v0.16.0 | modular-av.zip | 44 |
| modular-av-v0.16.0 | module.json | 235 |
| modular-av-v0.16.1 | modular-av.zip | 108 |
| modular-av-v0.16.1 | module.json | 742 |
| modular-av-v0.17.0 | modular-av.zip | 9 |
| modular-av-v0.17.0 | module.json | 5 |
| modular-av-v0.18.0 | modular-av.zip | 34 |
| modular-av-v0.18.0 | module.json | 107 |
| modular-av-v0.2.0 | modular-av.zip | 3 |
| modular-av-v0.2.0 | module.json | 2 |
| modular-av-v0.3.0 | modular-av.zip | 4 |
| modular-av-v0.3.0 | module.json | 2 |
| modular-av-v0.3.1 | modular-av.zip | 3 |
| modular-av-v0.3.1 | module.json | 2 |
| modular-av-v0.4.0 | modular-av.zip | 6 |
| modular-av-v0.4.0 | module.json | 2 |
| modular-av-v0.5.0 | modular-av.zip | 3 |
| modular-av-v0.5.0 | module.json | 5 |
| modular-av-v0.6.0 | modular-av.zip | 4 |
| modular-av-v0.6.0 | module.json | 5 |
| modular-av-v0.7.0 | modular-av.zip | 10 |
| modular-av-v0.7.0 | module.json | 6 |
| modular-av-v0.8.0 | modular-av.zip | 4 |
| modular-av-v0.8.0 | module.json | 6 |
| modular-av-v0.8.1 | modular-av.zip | 4 |
| modular-av-v0.8.1 | module.json | 7 |
| modular-av-v0.8.2 | modular-av.zip | 3 |
| modular-av-v0.8.2 | module.json | 6 |
| modular-av-v0.9.0 | modular-av.zip | 4 |
| modular-av-v0.9.0 | module.json | 6 |
| modular-av-v0.9.1 | modular-av.zip | 7 |
| modular-av-v0.9.1 | module.json | 8 |

</details>

## Badges

Every module has a badge, `badge-<module id>-light.svg` and `-dark.svg`. In a README on GitHub, the `<picture>` follows the viewer's theme:

```html
<a href="https://github.com/Affid/modular-av/tree/stats">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Affid/modular-av/stats/badge-modular-av-dock-dark.svg">
  <img alt="Downloads" src="https://raw.githubusercontent.com/Affid/modular-av/stats/badge-modular-av-dock-light.svg">
</picture>
</a>
```

Where only one image fits, such as a package page on foundryvtt.com, use either file on its own:

```html
<a href="https://github.com/Affid/modular-av/tree/stats"><img alt="Downloads" src="https://raw.githubusercontent.com/Affid/modular-av/stats/badge-modular-av-dock-dark.svg"></a>
```

## Data

- [`downloads.csv`](downloads.csv): every release file's total, once a day. The difference between two days is that day's downloads. A deleted release takes its downloads out of the totals.
- [`traffic.csv`](traffic.csv): GitHub's views and clones per day, with unique visitors. GitHub keeps only 14 days; this keeps them all. Unique cloners are mostly automated. Referrers are not saved: they name people's own Foundry servers.
