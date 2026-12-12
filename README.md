# Enchanted Hall

An ArcaneMP resource for music and magical lighting in Hogwarts Legacy's Great Hall. Staff can upload music, manage playback and customize reactive floating lights. Everyone can adjust their personal volume with `/music`.

## Installation

1. Place this folder, named `EnchantedHall`, in the server's `resources` directory and enable the resource.
2. Copy `data/config.example.json` to `data/config.json` if you do not have a configuration already. Add verified ArcaneMP account IDs to `allowedAccountIds` for staff access. Missing configuration fields are generated automatically on startup.
3. For a public server, set `streaming.bind` to an appropriate listening address and `streaming.baseUrl` to an address reachable by clients. The default is localhost on TCP port 27880. Allow access through the firewall or use an HTTPS reverse proxy. No npm dependencies are required.
4. Start the server and use `/music` in `HOG_GreatHall`. The room layout is discovered automatically using available collision geometry.

## Lighting placement

Use Lighting → Placement mode to choose Automatic, Manual only or Automatic + manual. Stand inside the Great Hall and choose Place light here; a clearance scan must succeed before the position is saved. Manual lights share the selected show, preset and movement settings and count toward the total light limit. Remove saved positions individually.

## Updates and repository hygiene

Keep `data/` when updating an existing installation. It contains runtime configuration, account permissions, uploaded audio, and cached room geometry. Git ignores runtime data; only the sanitized example configuration is tracked. Do not force-add local configuration or uploaded music. Use audio you have permission to share.

The plugin is designed for multiplayer, but live ArcaneMP multiplayer, rendering performance and streaming compatibility must be verified on the target server. The game browser must be able to reach the configured streaming endpoint.

## Development

Run `node --check` on the JavaScript files to validate syntax. No build step is required. In-game verification is required for native ArcaneMP APIs.
