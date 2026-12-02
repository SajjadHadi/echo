# Echo

**Your worst enemy is you, ten seconds ago.**

Echo is an arcade game about greed and bad decisions. Run around and grab coins. Every few seconds, the path you just took comes back as a ghost and walks it, back and forth, for the rest of the round. Touch one and it's over.

Nobody designs the maze. You do, one round trip at a time.

![Four lands: ghosts in coral repeat the hero's earlier paths while the hero collects coins, and one hero walks out through a gate and back in on the other side](screenshots/echo.gif)

## Follow the map

Twelve levels lie along a dotted trail to the treasure. Win a star and the trail draws itself to the next place. The map remembers your best score, your longest round and your stars for every level.

![The treasure map: an island with a dotted trail through numbered levels, a compass, a sea serpent, a ship and an X with a closed chest](screenshots/map.png)

Every land has its own way of turning your habits against you:

| | |
|---|---|
| ![Golden shore](screenshots/shore.png) **Golden shore.** Coins roll, and gates let you walk out on one side and in on the other. Your ghosts use them too. | ![Lightless caves](screenshots/cave.png) **Lightless caves.** You only see what is close, and some ghosts down here are faster than you. |
| ![Frozen peak](screenshots/peak.png) **Frozen peak.** You slide. Start turning before you need to. | ![The hoard](screenshots/hoard.png) **The hoard.** Three coins at a time, and a new ghost every 6 seconds. How greedy are you? |

<details>
<summary>All twelve levels</summary>

| | Level | Land | Twist | Points for 1, 2 and 3 stars |
|---|---|---|---|---|
| 1 | First steps | Mossy ruins | None. A ghost every 10 seconds | 10, 40, 90 |
| 2 | Four pillars | Mossy ruins | Big stones to hide behind | 15, 45, 95 |
| 3 | Short memory | Mossy ruins | A ghost every 7 seconds | 15, 35, 80 |
| 4 | Rolling gold | Golden shore | The coins roll | 15, 45, 95 |
| 5 | Sea gates | Golden shore | Two gates are connected | 15, 40, 90 |
| 6 | The old pier | Golden shore | Long walls and narrow lanes | 15, 30, 60 |
| 7 | Lights out | Lightless caves | Darkness | 15, 35, 75 |
| 8 | Restless | Lightless caves | Ghosts are faster than you | 10, 25, 55 |
| 9 | Deep gates | Lightless caves | Darkness and gates | 15, 40, 80 |
| 10 | Thin ice | Frozen peak | You slide | 15, 40, 90 |
| 11 | Avalanche | Frozen peak | Ice, rolling coins, a ghost every 8 seconds | 10, 30, 80 |
| 12 | The hoard | The hoard | Three coins at once, a ghost every 6 seconds | 30, 75, 160 |

</details>

## Dress up

Pick a colour, a hat, eyes and a scarf. Some are yours from the start, and the rest unlock as you win stars. Your ghosts wear whatever you wear, because they are you.

![The wardrobe: a teal captain with an eyepatch, and rows of colours, hats, eyes and scarves, some locked until you have enough stars](screenshots/wardrobe.png)

## How to play

| | Keyboard | Touch or mouse |
|---|---|---|
| Move | Arrow keys or WASD | Drag anywhere |
| Choose a level | Arrow keys, then Enter | Tap it, then Play |
| Play again | Any movement key | Tap, then drag |
| Pause | P or Esc | The map button |
| Back to the map | Esc again | The map button |
| Sound | M | The speaker button |

- **Streaks.** A coin is worth 1 point. Take the next one within 2.4 seconds and it's worth 2, then 3, up to 5. Hesitate and you start again at 1.
- **The ring** around you fills up as you record your next ghost. When it closes, the ghost appears where that path began.
- **Fair warnings.** Dotted lines show where each ghost is heading. The next ghost marks its starting point 3 seconds early, and a new one is harmless for its first second.
- **A tip:** tidy loops make tidy ghosts. Panic makes a mess you'll have to live with.

When you lose, the game tells you exactly which of your past selves did it.

<img src="screenshots/result.png" width="560" alt="Result screen: 28 points, one star, the way to the old pier is open, you ran into yourself from 19 seconds ago">

It fits phones too, upright or sideways:

![Three phone screens: the map turned upright, a level in the ruins, and the wardrobe](screenshots/phones.png)

## Get it running

**In a browser:** download this repository and open [`game/index.html`](game/index.html). There is nothing to install, and it works offline.

**As an app:** Echo is packaged with [Tauri](https://tauri.app), so the Windows app is only about 3 MB. You need [Node.js](https://nodejs.org) 22 and [Tauri's prerequisites](https://v2.tauri.app/start/prerequisites/), then run `npm install` once.

| Platform | How to build it | State |
|---|---|---|
| Windows | `npm run desktop` | Built and running. The installer lands in `src-tauri/target/release/bundle/nsis` |
| Mac | `npm run desktop` on a Mac, or the GitHub workflow | Set up, not built yet |
| Android | `npx tauri android init` once, then `npm run android`, or the GitHub workflow | Set up, not built yet |
| iPhone | The GitHub workflow, for the simulator | Set up, not built yet. A real iPhone needs a paid Apple Developer account |

The workflow is called **Build apps** and lives in [`.github/workflows/build.yml`](.github/workflows/build.yml). Start it from the Actions tab, or push a tag such as `v1.0.0`. None of the apps are signed with a store certificate yet, so Windows and Mac will warn you before opening them.

## Under the hood

Plain JavaScript, Canvas 2D and Web Audio. There is no game engine, and not one image or sound file: the map, the lands, the characters and every sound are made in code.

| File | What's in it |
|---|---|
| [`game/rules.js`](game/rules.js) | The twelve levels and all the rules, with no drawing |
| [`game/art.js`](game/art.js) | The lands, the hero and everything to wear |
| [`game/map.js`](game/map.js) | The treasure map |
| [`game/main.js`](game/main.js) | Screens, saved progress, sound, controls and the frame loop |
| [`src-tauri/`](src-tauri) | The small shell that turns it into an app |

The rules run at a fixed 60 steps a second, separate from the drawing, so a ghost repeats your path exactly on any screen. The same level, seed and moves always give the same game.

**Run the checks** with `npm test`, or open `game/index.html#test`. They play every level many times, on wide and upright arenas, and confirm that ghosts repeat their paths exactly, nobody walks through stone, gates connect, and coins never land inside a block.

**Make your own level:** add an entry to `LEVELS` in `game/rules.js` and a spot for it to `SPOTS` in `game/map.js`. The comment above the levels explains every twist you can combine.

The fonts are Bowlby One and Grandstander, both under the Open Font License. The licences are in [`game/fonts`](game/fonts).
