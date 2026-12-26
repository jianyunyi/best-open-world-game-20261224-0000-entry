# ASHFALL VALE

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/jianyunyi/best-open-world-game-20261224-0000-entry/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/jianyunyi/best-open-world-game-20261224-0000-entry/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

## The Cartographer’s Road

On Wren’s last map, five gold marks kept the roads of the vale connected. Tonight every one is dark. Ash is blowing down from the highlands, the ferries have stopped ringing their bells, and pieces of the atlas are scattered from the pines to the salt flats.

You’re Wren, an apprentice cartographer with a lantern on the end of a walking staff. Carry its flame to five landmarks, record what wakes up at each one, and turn back the storm. The lights have an order. **The road you take between them is yours.**

## First crossing

Open `game/index.html` in a desktop browser. No install, server, account, or connection is needed. Click **Begin Journey** or press **Enter**.

1. Walk down and right from Bramblewick’s signpost to the striped sail. Press **F** to board. The cart picks up speed on packed earth.
2. Take the timber bridge east. Prefer water? A skiff waits on the west bank just north of the bridge. Row close to dry ground before pressing **F** to land.
3. Follow the floating gold arrow to Reedlight. Get off the cart, aim at a wraith and swing. Step in again after the knockback. Three hits disperse a wraith.
4. Stand on the stone ring and press **E**. Watch the first pillar rise, then open the journal to read Wren’s note. The compass now points toward the next leg.

## Controls

| Input | Action |
| --- | --- |
| WASD or arrows | Walk, steer or row in eight directions |
| Shift | Sprint on foot; ease off to recover stamina |
| Mouse | Aim the lantern-staff; movement keys return aim to your heading |
| Click or Space | Swing in an arc; hold to keep striking on foot |
| E | Talk, advance dialogue, open a chest, board, disembark or relight a beacon |
| F | Board or leave a nearby vehicle, even in a crowd |
| M | Open or close the field atlas |
| Tab | Open or close the journal |
| Shift + M, or M while paused | Mute or restore sound |
| H | Field guide |
| P or Esc | Pause, resume or close a panel |
| R | Restart; Enter confirms and Esc cancels |
| Enter | Start, continue after a fall or explore after the ending |

## A field atlas

The 5,200 × 5,200 vale is one continuous landscape. **Bramblewick** sits among the orchards of Honeymead. **Saltmere Port** overlooks Mirrorwater’s eastern shore, where the lake road turns toward the dunes of the Saffron Flats. **Cinderwatch** keeps a foothold in the Ash Highlands. Talk to the nine residents for directions, local stories and field advice. Visiting a town moves your recovery point there.

| Flame | Landmark | Field note |
| --- | --- | --- |
| I | Reedlight Lighthouse | The striped tower stands on the narrow spit south of Mirrorwater. |
| II | Windmill Hill | Cross back west and climb through Elderpine beneath the turning sails. |
| III | Sunken Shrine | The northern crossing leads to a lily pool above the lake. |
| IV | The Sky Arch | Look for twin red banners against the snow of Frostcap Ridge. |
| V | Volcano Rim | Follow the road beyond Cinderwatch to the fractured ground around the last flame. |

**Reading the map.** North stays up. The gold compass diamond points along the next stretch of trail. On land, the dotted line traces a route around buildings and water to the active flame; aboard a boat it shows a direct bearing. The quest panel gives straight-line distance. Numbered markers become stars as you light them. The atlas records surveyed sites, and the journal keeps each new entry.

**Off the road.** Watch for foxes, deer and birds. Collect 30 turquoise shards to restore the atlas. Each one expands the radius in which Wren marks finds on the map. Twelve wild mint plants restore a heart apiece and stay rooted if you’re healthy. Brass chests yield twelve coins; wraiths yield five. Falling returns you to the last town with your discoveries intact.

**After dark.** A day takes six minutes of active play. Lamps and fireflies come out at dusk. The ash thickens with each light, but there’s no countdown. Every flame restores your health and stamina, alternating between an extra heart and a longer sprint reserve. After the fifth, review your time, shards, victories and falls, then keep exploring.

## Running and verifying

The game uses Canvas 2D, system fonts and synthesized Web Audio. The valley illustration, terrain tiles, characters, buildings and maps are drawn in code. Progress saves locally when browser storage is available. Use `?seed=42` for a different arrangement of scenery and finds with its own save. The default seed is `1`.

Run `node --test tests/smoke.mjs` for the offline simulation checks. `shots.json` lists four deterministic, frozen views; each sets `window.__ashfall.ready` after drawing and leaves the live save alone. Once the JPEG captures are in `screenshots/`, run `MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts` with a TypeScript-capable Node runtime to copy the entry and build the dossier.
