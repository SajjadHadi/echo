# Echo

**Your worst enemy is you, ten seconds ago.**

Echo is a small arcade game about greed and bad decisions. Run around a stone clearing and grab coins. Every 10 seconds, the path you just took comes back as a ghost and walks it, back and forth, for the rest of the round. Touch one and it's over.

Nobody designs the maze. You do, one round trip at a time.

![Ghosts repeating the hero's earlier paths while the hero collects coins](screenshots/echo.gif)

## Play

Download [`index.html`](index.html) and open it in a browser. That's the whole game: one file, nothing to install. It's laid out for computers and phones, upright or sideways.

| | Keyboard | Touch or mouse |
|---|---|---|
| Move | Arrow keys or WASD | Drag anywhere |
| Play again | Any movement key, Space or Enter | Tap, then drag |
| Pause | P or Esc | Switch to another tab or app |
| Sound | M | The speaker button |

## How it works

- **Coins and streaks.** A coin is worth 1 point. Take the next one within 2.4 seconds and it's worth 2, then 3, up to 5. Hesitate and you start again at 1.
- **Echoes.** The ring around the hero fills up as you record your next ghost. When it closes, the ghost appears where you were 10 seconds ago.
- **Fair warnings.** Dotted lines show where each ghost is heading. The next ghost marks its starting point 3 seconds early, and a new one is harmless for its first second.
- **A new arena every round.** The five stone blocks move each time. Your best score stays in your browser.

When you lose, the game tells you exactly which of your past selves did it.

| Before the first move | A minute in | Caught |
|---|---|---|
| ![Start screen with the hero, a coin and the instructions](screenshots/start.png) | ![Five ghosts crossing the arena with dotted lines ahead of them](screenshots/play.png) | ![Result screen: new best 79, you ran into yourself from 45 seconds ago](screenshots/result.png) |

<img src="screenshots/phone.png" width="260" alt="The same game on an upright phone, with a five-times streak running">

**A tip:** tidy loops make tidy ghosts. Panic makes a mess you'll have to live with.

## Under the hood

Plain JavaScript, Canvas 2D and Web Audio in a single file. There is no game engine, no build step and no image or sound file: the hero, the ghosts, the stones, the leaves and every sound are made in code. The lettering comes from Google Fonts, with a plainer font when you're offline.

The rules run at a fixed 60 steps a second, separate from the drawing, so a ghost repeats your path exactly on any screen. The same arena and the same moves always give the same game.

**Run the checks:** open `index.html#test`. It plays 40 long games and confirms that ghosts repeat their paths exactly, nobody walks through stone, and coins never land inside a block.

**Change the feel:** the numbers are at the top of the script. These matter most:

| Name | What it does |
|---|---|
| `ECHO_EVERY` | How long a path is before it comes back |
| `SPEED` | How fast you and your ghosts run |
| `TOUCH` | How close counts as a hit |
| `STREAK_TIME` | How long you have to keep a streak alive |
