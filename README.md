# Enchanted Hall

Enchanted Hall is a standalone ArcaneMP resource that brings music and magical, music-reactive lighting to the Great Hall in Hogwarts Legacy. Designed for the Yule Ball, celebrations and roleplay events.

## Features

- In-game music uploads with automatic duration detection (MP3, OGG and WAV, up to 30 MiB per track).
- Music library, playback controls, queue, shuffle and repeat.
- Synchronized playback with HTTP audio streaming.
- Great Hall region detection, smooth exterior volume fading, reverb and muffling.
- Personal volume controls for every player.
- Music-reactive floating lights with built-in and custom colour presets.
- Randomized colours, movement patterns, and automatic light-show cycling.
- Automatic, manual or combined light placement, with collision-based clearance checks.
- Staff-only management controls.
- Standalone installation with no additional npm packages or external database.

## Installation

1. Place the `EnchantedHall` folder in your ArcaneMP server's `resources` directory and enable the resource.
2. Copy `data/config.example.json` to `data/config.json` if it does not already exist.
3. Add the verified ArcaneMP account IDs of staff members to `allowedAccountIds` in `data/config.json`.
4. Configure the audio streaming endpoint if the server is accessible to remote players (see below).
5. Start or restart the server and use `/music` in-game.

The resource automatically uses the `HOG_GreatHall` region. No manual music-zone setup is required.

## Permissions

Everyone can use `/music` to adjust their personal volume. Only players listed in `allowedAccountIds` can manage music, uploads, the queue, shared volume and lighting.

```json
"allowedAccountIds": ["YOUR_ARCANEMP_ACCOUNT_ID"]
```

## Audio streaming

Enchanted Hall runs its own HTTP audio streaming service on a separate TCP port from the ArcaneMP game server. This allows clients to begin playback without waiting for a full audio file transfer.

For local development on the same computer, the default configuration is sufficient:

```json
"streaming": {
  "bind": "127.0.0.1",
  "port": 27880,
  "baseUrl": "http://127.0.0.1:27880"
}
```

For a public multiplayer server, use a reachable address, for example:

```json
"streaming": {
  "bind": "0.0.0.0",
  "port": 27880,
  "baseUrl": "http://YOUR_SERVER_IP:27880"
}
```

Allow incoming TCP traffic on the configured port, or use an HTTPS reverse proxy. HTTPS is recommended for public deployments. Hosting providers may require an additional port allocation. Do not use localhost as the client-facing `baseUrl` for remote players.

## Usage

Open `/music` to access the interface. Authorized staff can upload songs, manage the library and queue, and customize lighting. Titles can be edited before uploading; duration is detected automatically.

The Lighting tab offers Hogwarts house palettes, other built-in presets and custom colour presets. Choose a light show, movement pattern, brightness and reaction strength. Cycle and Random modes automatically switch between reactive light shows.

Automatic placement discovers positions using loaded collision geometry. For manual placement, stand inside the Great Hall and select **Place light here**. Positions must pass the clearance check and can be removed individually. Manual lights can be combined with automatic lights, up to the configured total (maximum 24).

## Performance and compatibility

The resource limits lighting updates, skips insignificant changes, caches room geometry and disables custom light shadows. Audio streaming uses HTTP byte ranges and client-side audio processing.

Live multiplayer synchronization, streaming compatibility, room coverage and rendering performance should be verified on the target server before a large event. Automatic placement depends on collision geometry available to the client.

## Updating

Replace the resource files while preserving your existing `data/` directory. It contains your configuration, uploaded music, custom presets and cached light positions.

Runtime data is excluded from Git by default. Keep your real configuration, account IDs and uploaded music out of the public repository. Only upload and play music you have permission to share.
