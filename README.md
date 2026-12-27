# Doodle War ✏️

A turn-based artillery game fought in the margins of a notebook. Pick one of six doodles, read the wind, set
your angle and power, and erase the other team off the page. Play against bots, pass one device around, or open
an online room and send a friend its 4-letter code.

Built with TypeScript, Phaser 4 and React, with a Colyseus server for online rooms. There are no art or sound
files: every sprite, paper texture, sound effect and music track is made in code when the game starts. The
only bundled assets are two open-source fonts, Patrick Hand and Permanent Marker.

![A 3v3 match on Margin Hills, with all six doodles on the page](docs/screenshot-battle.jpg)

## How this was built

I made this game with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding agent, and the
history says so: the commits carry a `Co-Authored-By: Claude` line.

I decided what to make (a turn-based artillery game with a theme of its own), chose the notebook-doodle idea
and the order to build it in (offline first, online rooms after), and set the bar for how finished it should
feel. Claude wrote the code, the tests and these docs.

## Run it

```bash
pnpm install
pnpm dev          # the game at http://localhost:5173, the room server at ws://localhost:2567
pnpm build        # static site in apps/web/dist; upload that folder to any static host
pnpm preview      # serve the build locally to check it
pnpm check        # types, lint, tests and formatting; run it before committing
```

Needs Node 22 (22.12 or newer) or Node 24, and [pnpm](https://pnpm.io). The pnpm version is pinned in
`package.json`; run `corepack enable` once and the right one is fetched for you. pnpm is the only package
manager for this project: `pnpm-lock.yaml` is the one lockfile, and other managers' lockfiles are ignored by
git so a second one can never be committed.

In development the game looks for the room server on the same host at port 2567, so a phone on the same
Wi-Fi can open `http://<your computer's address>:5173` and join a room too.

## How to play

| Action                | Keyboard                              | Touch          |
| --------------------- | ------------------------------------- | -------------- |
| Walk                  | ← → or A D                            | ◀ ▶            |
| Aim                   | ↑ ↓ or W S                            | ▲ ▼            |
| Charge and fire       | Hold Space, release                   | Hold FIRE      |
| Pick a weapon         | 1 2 3 (3 is the special)              | Weapon buttons |
| Hop out of a crater   | J or Shift                            | ⤴              |
| Draw an ink line      | E, then drag                          | ✎, then drag   |
| Look around           | Drag, scroll to zoom, Tab for the map | Drag, pinch    |
| Chat (online)         | Enter, type, Enter to send            | 💬             |

Tips point these out during the first matches, and **How to play** on the title screen explains the rest.

### A match

- **Turn order runs on delay, not rounds.** Every action adds to the unit's delay, and the unit with the
  least delay goes next. Heavy weapons, walking far and drawing all push the next turn back, so a quick
  light shot can earn two turns in a row. The queue at the top shows who's next.
- **Wind** holds for four turns, then shifts a little from where it was, so the last shot is still a guide.
  The dots under the fan count down the turns it has left. It pushes every shot; light ones like the Paper
  Dart feel it most.
- **Terrain is destructible.** Explosions erase the pencil ground, and a unit standing over a crater falls
  in. Falling off the page is a knockout.
- **The special** (weapon 3) charges a little each turn, and faster when you deal or take damage.
- **Draw:** once per match, each unit can ink a short line of new ground, as a wall or a bridge. The Pencil
  Tank's line can be 60% longer.
- **Statuses** last for the hit unit's next turn. **Inked** walks half as far and its turn comes 100 delay
  later; **Stuck** can't walk or hop; **Highlighted** takes 35% more from the next hit.
- **Hop** spends part of the turn's walking to jump out of a crater or onto a ledge.
- **Pickups** parachute in every few turns: a **Band-Aid** heals 250, a **Gold Star** adds 50 to the
  special, an **Ink Refill** gives back the Draw. Walk over one to take it. A blast near one pops it.
- **Sudden death** starts on turn 40: every hit does 1.5× damage and the wind can blow harder.

### Going back

The browser's Back button, or a back swipe on a phone, moves through the game one screen at a time: from the
stage select to the doodle select to the title. An open picker or the pause menu closes first. Where Back
would leave a match, an online room or the game itself, a dialog asks before anything is lost. A match on one
device pauses while the dialog is open. An online match keeps going, turn clock included. Pressing Back again
closes the dialog.

Browsers put two limits on this. They skip history entries that a page adds before the player has touched it,
so until the first tap Back leaves the page as usual. And closing the tab or reloading, during a match or in a
room, can only bring up the browser's own prompt, which some phones don't show.

### The doodles

Each doodle has a job, a passive that bends one rule, two shots and a special. The select screen shows their
health and mobility from these numbers, plus strengths and weaknesses.

![The doodle select, with the Ink Squid picked](docs/screenshot-select.jpg)

| Doodle       | Role        | HP   | Passive                                             | Shots                                                                                | Special                                                    |
| ------------ | ----------- | ---- | --------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| Pencil Tank  | All-rounder | 1000 | Sketch Artist: a 60% longer Draw line               | Graphite Shell; Twin Lead, one shell short and one long                              | Sharpener: tunnels in, then goes off big                   |
| Ink Squid    | Controller  | 950  | Sticky Ink: inked enemies move less and act later   | Ink Blot, a wide splash; Splatter, which splits in three at the top                  | Ink Storm: a rain of seven drops                           |
| Paper Plane  | Skirmisher  | 880  | Glide: walks off ledges into a glide across gaps    | Paper Dart, a glider the wind pushes hard; Crumple Ball, which barely feels it       | Squadron: three darts in formation                         |
| Stapler Mech | Heavy       | 1150 | Plated: 20% less damage from splash                 | Staple, fast and flat; Rubber Band, which bounces twice                              | Staple Storm: five staples in a burst                      |
| Highlighter  | Sniper      | 900  | Laser Sight: sees the first stretch of its beam     | Cap Toss, a lob that marks; Neon Line, a straight beam that needs a turn to recharge | Overdrive: cuts through every doodle on it and a thin wall |
| Glue Blob    | Builder     | 1050 | Sticky Feet: climbs slopes more than twice as steep | Glue Glob; Glue Wall, which builds a mound of glue                                   | Super Glue: a big blast that sticks enemies in place       |

Beams ignore wind and gravity, so the Highlighter needs a clear line; the Glue Wall is the counter, since it
builds cover anywhere. Overdrive cuts through a Glue Wall or a Draw line, but a hill stops it. The Laser Sight
shows the first 450px of the line, so a close shot is a sure thing and a long one is lined up by eye. Neon
Line can't fire two turns running, and Cap Toss fills the turn between: mark a doodle, then beam it. The
Highlighter can aim 30° below level, and the Glue Blob can't fire flatter than 15°.

There are five maps (Margin Hills, Sticky Notes, Coffee Ring, Spiral Tower and Paper Bridges), each drawn in
its own material: graphite hills with grass, sticky notes, a coffee stain, blue ballpoint and cardboard.
**Every map is a mirror image down the middle, and both teams start in mirrored spots,** so neither side gets
the better ground. **Remix** reshuffles a map's details for a new layout that is just as symmetric. Matches run
from 1v1 to 3v3, and bots come in three levels.

## Online play

**Play Online** on the title screen creates a room and shows its code, such as `KQ7P`, and an invite link
(`?room=KQ7P`) that joins it directly. The host picks the map and the teams, and can fill empty seats with
bots. A player whose connection drops has 45 seconds to come back, and reloading the page rejoins the same
seat.

Everyone in the room can chat, in the lobby and through the match. In battle a line shows up twice: in a
speech bubble over the sender's doodle, and in a short feed under the turn queue, which also covers doodles
that are off screen. Enter opens the chat unless something else already uses it: a text field, the pause
menu, or a button reached with Tab. Enter is not a fire key, so a habit from other games can't waste a
turn. On a phone, 💬 opens it, the field sits at the top of the screen where the keyboard can't cover it, and
the controls under the keyboard step aside while typing.

The server cleans every line before sending it on. It strips characters that hide or reverse text, trims
piles of accents, and caps a line at 120 characters. A light word filter then swaps strong swear words and
slurs, in English and Indonesian, for comic-strip symbols such as `#@$%!`. It matches whole words, so
"pantai" and "class" are left alone, and sees through capitals, accents, digits for letters and stretched
letters, but not a word spelled out with spaces. Each player may send 5 lines at once, then one every
1.5 seconds. A line over that is dropped, and only the sender sees "Slow down a little". A room keeps its
last 30 lines in memory, so a player who joins or reloads sees the talk so far. Nothing is written to disk.

The server runs the match. Clients send what the player does (walk, aim, fire, draw, hop, skip), and the
server runs the rules and sends back what happened. Walking is the one exception: it's predicted on the
client so your own doodle moves without waiting for the network. Walking works in whole pixels, so the
server arrives at the same spot.

## Putting it online

The game and the room server are hosted separately. The game is a static site and works on its own: bots
and pass-and-play need no server. The room server is only needed for **Play Online**.

The game is at `doodle-war.farulivan.com`, on Cloudflare, and the room server at
`doodle-war-rooms.farulivan.com`, on Railway. Every merge to `main` goes live on both. Neither host needs a
secret on GitHub: each reads the repository through its own GitHub app.

### The game

`pnpm build` writes a static site to `apps/web/dist`, which any static host can serve. Where the host builds
for you, the build command is `pnpm build` and the output folder is `apps/web/dist`. It uses relative
paths, so it works at the top of a domain or in a subfolder such as `example.com/doodle-war/`.

The room server's address is fixed at build time. Set `VITE_SERVER_URL` to it when building, such as
`VITE_SERVER_URL=wss://rooms.example.com pnpm build`. A build without it still plays offline, and its online
menu says online play isn't set up for that build.

The build is an installable web app with a service worker: once loaded, it plays offline against bots. Pages
are fetched network-first, so a new release shows up on the next visit; the hashed files in `assets/` are
cached for good. The link preview uses `og.jpg` at its full address, since some sites only read an absolute
one, so `og:image` in `apps/web/index.html` has to change if the game moves.

### On Cloudflare

The game is a Worker that serves only files, which is free with no limit on visits. `wrangler.jsonc` says
what the site is (`apps/web/dist`), what the Worker is called and which address it answers on.
`apps/web/public/_headers` keeps the hashed files in `assets/` for a year, has every other file checked
again on each visit, and adds `X-Content-Type-Options: nosniff` and a `Referrer-Policy` to every response.

The build is set up once in the Cloudflare dashboard, under the Worker's **Settings → Build**, and these
values live only there:

| Setting         | Value                                                                                  |
| --------------- | -------------------------------------------------------------------------------------- |
| Git branch      | `main`                                                                                 |
| Build command   | `corepack pnpm install --frozen-lockfile && corepack pnpm build`                       |
| Deploy command  | `./node_modules/.bin/wrangler deploy`                                                  |
| Preview command | `./node_modules/.bin/wrangler preview`                                                 |
| Build variables | `SKIP_DEPENDENCY_INSTALL` = `1`, `VITE_SERVER_URL` = `wss://doodle-war-rooms.farulivan.com` |

They differ from Cloudflare's defaults for two reasons. Its builder comes with an older pnpm than the one
pinned here and would install with that, so the variable turns its own install off and the build command
fetches the pinned pnpm through Corepack instead. And its default commands start with `npx`, so these call
the wrangler that `pnpm-lock.yaml` pins. `VITE_SERVER_URL` isn't a secret: it ends up in the game's code.

With **Enable Preview Builds** ticked, every pull request is built too and gets an address of its own at
`workers.dev`. Those addresses are public, and they play offline only, because the room server accepts
only the game's own address.

To serve a build locally the way Cloudflare will, headers included: `pnpm build && pnpm exec wrangler dev`.

**What the domain adds.** Two settings of `farulivan.com` each put a small script on every page it serves,
this game's included. They are Cloudflare's, not the game's, and nothing in this repo switches them on or
off:

- **Web Analytics** counts visits and measures loading. Its script comes from
  `static.cloudflareinsights.com` and reports each page view to `/cdn-cgi/rum` on the same domain: the
  page's address, how long it took to load, and the browser and system version. It sets no cookie and
  keeps nothing in the browser.
- **The bot check** (Cloudflare calls it JavaScript Detections) runs a short test from
  `/cdn-cgi/challenge-platform/` to tell browsers from bots, and keeps the result in a `cf_clearance`
  cookie on `.farulivan.com`. It never blocks or challenges a visitor.

### The room server

`apps/server/Dockerfile` builds an image that listens on `$PORT` (2567 if unset). Any host that runs a
container and passes WebSockets through can run it. Build it from the repository root:

```bash
docker build -f apps/server/Dockerfile -t doodle-war-server .
docker run -p 2567:2567 doodle-war-server
```

Two variables set what it accepts:

| Variable          | What it does                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------ |
| `ALLOWED_ORIGINS` | The sites a browser may use it from, comma-separated, such as `https://doodle-war.farulivan.com`. A browser on any other site is refused before a room is made. Unset, any site may: fine on a laptop, not online. |
| `MAX_ROOMS`       | Rooms open at once, 10 if unset. Past it, a new room is refused with "Too many rooms are open right now", and the rooms already open still take players. |

Rooms live in memory, so a restart ends the matches in progress. The server keeps nothing on disk, and one
instance is enough: matches are short and small. A room closes once no player has sent anything for 10
minutes, so a lobby left open in a tab doesn't hold one of the `MAX_ROOMS` slots.

**What it costs to run.** `pnpm --filter @doodle/server bench -- --rooms 20` plays 20 matches at once
against an in-process server, each a scripted player against a server bot, and reports what they used. On
a laptop:

| Measured                | Result                                         |
| ----------------------- | ---------------------------------------------- |
| An average match        | 91 s and 14 turns                              |
| Memory                  | about 6 MB per match in progress               |
| CPU                     | 0.9 s per match, most of it the bot's planning |
| Sent by the server      | about 40 KB per player per minute              |

The Docker image idles at about 80 MB. Memory is the limit, so an instance with 512 MB holds dozens of
matches at once. The bench's own clients run in the same process, so its figures are a little high.

### On Railway

The room server runs on Railway from `apps/server/Dockerfile`. Its settings live in the Railway dashboard:

| Setting         | Value                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| Services        | one, for `apps/server`                                                                                    |
| Source          | `farulivan/doodle-war`, branch `main`, with **Wait for CI** on, and no root directory                     |
| Build           | builder Dockerfile at `apps/server/Dockerfile`, with no build command                                     |
| Watch paths     | `/apps/server/**`, `/packages/sim/**`, `/package.json`, `/pnpm-lock.yaml`, `/pnpm-workspace.yaml`, `/tsconfig.base.json` |
| Start command   | none                                                                                                      |
| Variables       | `PORT` = `2567`, `ALLOWED_ORIGINS` = `https://doodle-war.farulivan.com`                                   |
| Region          | Southeast Asia (Singapore)                                                                                |
| Replicas        | 1                                                                                                         |
| Resource limits | at most 512 MB of memory and 1 vCPU                                                                       |
| Restart policy  | on failure                                                                                                |
| Domain          | `doodle-war-rooms.farulivan.com` on port 2567: a CNAME in Cloudflare's DNS with the proxy off, and Railway's own certificate |

- **One service, built from the whole repository:** Railway's GitHub import makes a service for each
  package in the workspace, the game's included, and fills in pnpm build and start commands for each. Only
  the server's service is kept, since the game is on Cloudflare, and its build and start commands are
  cleared. The Dockerfile then builds from the repository root, which it needs for `packages/sim` and the
  lockfile, and its `CMD` runs Node with no pnpm process beside it.
- **Wait for CI:** a merge goes live only once the Check job has passed on `main` as well.
- **Watch paths:** a restart ends the matches in progress, so a change to the game alone doesn't redeploy
  the server.
- **One replica:** rooms live in memory, so a second instance wouldn't know the first one's codes.
- **Resource limits are ceilings,** not a size Railway bills for. It bills what the server uses: about
  80 MB idle, and about 140 MB with all 10 rooms playing. Past 512 MB the server is restarted, which ends
  its matches, so a leak can't grow past that. Node runs the game on one thread, so 1 vCPU is as much as it
  can use.
- **A hard usage limit** on Railway's Usage page caps the bill, whatever happens to the server.
- **`X-Real-IP` comes from Railway, not the client.** The limits per address trust it, and Railway's docs
  don't say whether it replaces one the client sends. On the live server it does: three rooms asked for
  from one machine, each claiming another address, count against one address. To check it again after a
  change to the hosting:

  ```sh
  for ip in 203.0.113.1 203.0.113.2 203.0.113.3; do
    curl -s -X POST https://doodle-war-rooms.farulivan.com/matchmake/create/doodle \
      -H 'content-type: application/json' -H "X-Real-IP: $ip" -d '{}'; echo
  done
  ```

  The third should answer "You already have 2 rooms open", and the second too if that machine already has
  a room open. If all three make a room, Railway passes the client's header on, and the limits per address
  do nothing until the server sits behind Cloudflare's proxy instead. A phone on mobile data must also
  still make a room while two lobbies are open in laptop tabs. If the phone is told 2 rooms are open, every
  player looks like one address, and the limits have to come off.

## How the code is organised

A pnpm workspace with three packages:

```
packages/sim    The rules: terrain, shots, turn order, pickups, bots, and the online protocol
apps/web        The game: Phaser scene, React menus and HUD, the art and the audio
apps/server     The room server: a Colyseus room that runs the same rules for online matches
```

| Layer          | Choice                                                     |
| -------------- | ---------------------------------------------------------- |
| Rendering      | [Phaser 4](https://phaser.io) (WebGL)                      |
| Menus and HUD  | React 19, over the canvas                                  |
| Art            | Canvas 2D vector rigs, plus [rough.js](https://roughjs.com) for effects, drawn at runtime |
| Rules          | `@doodle/sim`, plain TypeScript with no DOM                |
| Online         | [Colyseus 0.18](https://colyseus.io)                       |
| Build and test | Vite 8, Vitest, TypeScript 7                               |
| Hosting        | Cloudflare Workers for the game, Railway for the room server |

### How it works

- **One set of rules.** `@doodle/sim` runs in the browser for offline play and on the server for online
  matches, so the rules live in one place and are tested without a browser. It draws its randomness from a
  seeded generator, never `Math.random`, so a seed replays the same match.
- **The terrain is a byte per pixel:** empty, pencil or ink. It decides every collision. The renderer keeps
  its own copy, applies the same crater and ink operations in step with the shot's animation, and redraws
  only the 256 px tiles that changed. The pencil shading comes from each pixel's distance to the nearest
  edge, so it reads as hatching and doesn't band under overhangs.
- **A shot is worked out in full the moment it's fired.** The sim runs it at a fixed 60 steps a second,
  moving no more than about a pixel between collision checks, and returns the projectiles' paths and a
  timeline of what happens: explosions, craters, damage, falls, pickups. The game then plays that timeline
  back. Online, the server sends the result rather than having each browser run the shot, so browsers
  whose `Math.sin` differs in the last digit can't drift apart.
- **Online clients copy the server.** The terrain is sent once, run-length encoded (about 50× smaller), and
  stays identical byte for byte because craters are whole-pixel operations.
- **Bots search.** They try a coarse grid of angle, power, weapon and facing as dry-run shots, refine the
  best few, and then miss on purpose by an amount that depends on their level. They read the wind exactly;
  the miss stands in for skill. They also weigh walking over to a pickup. In the browser this runs in a
  Web Worker, so the game keeps animating while a bot thinks.
- **The doodles are rigs.** Each one (`apps/web/src/game/art/characters/`) is a tree of parts: body,
  turret, barrel, eyes, pupils, brows, mouth, scarf. Each part has a few frames and three "boil" variants
  with slightly different lines. A pose function places every part from the doodle's mood (idle, walking,
  aiming, charging, firing, hurt, falling, cheering, erased), its aim, its charge and the wind, so eyes
  follow the shot in flight and scarves blow with the wind. The drawing kit (`art/kit.ts`) gives every
  shape a marker outline that is heavier on the shadow side, a hatched shadow and a lit rim. The
  battlefield packs each doodle's parts into one texture at 3x; the menus draw the same rig onto a
  canvas, which is how the select screens show a live doodle.
- **Shots leave from the barrel.** Every unit has a barrel `mount` in `packages/sim/src/defs.ts`, and the
  art reads the same numbers, so the projectile starts at the tip that is drawn.
- **The canvas runs at the screen's pixel density** (up to 2x). Phaser 4 has no setting for that, so
  `controller.ts` sizes the canvas itself and the camera's zoom carries the factor (`view/dpr.ts`).

### Things to know before changing it

- **Change rules in `packages/sim`,** never in the game or the server, and keep it free of the DOM,
  Phaser and `Math.random`. Both sides import it as TypeScript source; there's no build step for it.
- **Change the terrain only through `Terrain`'s operations** (`carveCircle`, `fillCircle`, `fillThickLine`).
  Online clients replay the same operations to stay identical to the server. A glue build goes around the
  doodles' bodies, so its event carries those circles (`skip`), and the client fills around the same ones.
- **The bot worker rebuilds the game state from a message** (`PlanRequest` in `apps/web/src/game/bot.worker.ts`).
  A new field on `GameState` that the bots should read has to be added there too.
- **Messages between the game and the server are typed in one place,** `packages/sim/src/protocol.ts`.
- **Phaser textures outlive the images that use them.** `TerrainView.destroy()` destroys its images first;
  removing a texture that an image still shows breaks rendering. The doodles' atlases are built once per
  kind and kept for the session for the same reason.
- **A new screen needs an entry in `BACK`** (`apps/web/src/ui/App.tsx`): where Back goes from it, and how many
  presses it is from leaving. A picker or menu that opens over a screen calls `useBack` instead. The browser
  history behind both is in `apps/web/src/ui/backStack.ts`.
- **To work on a doodle's art,** run `pnpm dev` and open `http://localhost:5173/?gallery`. It shows every
  doodle in every mood, large and at battlefield size, with its hitbox and barrel drawn over it. The
  gallery exists only in development builds.

## Tests

`pnpm test` runs 95 tests:

- **`packages/sim/test/sim.test.ts`:** terrain operations, every map, the turn flow (the same seed replays
  the same match, delay decides who's next, craters, falls, Draw), the wind holding for four turns and then
  shifting a little, the protocol's encoding, pickups, the hop, and the bots: that one plans quickly on a
  real map, and that a hurt one walks over to a Band-Aid.
- **`packages/sim/test/roster.test.ts`:** what sets each doodle apart. The beam bursts where its power
  says and stays straight in any wind; Neon Line sits out the turn after it fires; Overdrive goes through
  two doodles in a row, and through a thin wall but not a thick one; a mark adds 35% to the next hit; glue
  builds where it lands and never inside a doodle; Super Glue keeps its target from walking; a rain of ink
  pushes a turn back once, not once per drop; the Stapler takes less splash; the Plane glides over a gap
  the others fall into; the Glue Blob climbs a step the Pencil Tank can't; the Pencil Tank draws further.
  It also checks that every map and its spawns are mirror images, and that no doodle's shot starts inside
  its own body at any angle it can aim.
- **`packages/sim/test/fullmatch.test.ts`:** whole bot-against-bot matches on each of the five maps, which
  have to end with a winner.
- **`apps/server/test/room.test.ts`:** a real server on a local port. Two clients make a room, start a 1v1,
  check that the terrain they receive is identical, walk and fire. Others fill a team with a bot and check
  that it plays its own turn, that no one gets into a room without its code, and that a client flooding
  the room with messages is dropped.
- **`apps/web/test/backStack.test.ts`:** the Back button, against a stand-in for the browser that skips entries
  added without a tap, as Chrome does. Each screen gets its own Back, the player is asked every time but never
  held, a reload leaves no dead presses behind, and "Close game" finds the page before the game.

## Checks and security

**Every pull request** is checked by GitHub Actions (`.github/workflows/ci.yml`):

- **Check** installs exactly what `pnpm-lock.yaml` lists, then runs `pnpm check` (types, lint, the tests
  above and formatting) and `pnpm build`. It runs again on `main` after each merge.
- **Dependency review** fails if the pull request adds or upgrades a package with a known vulnerability of
  moderate severity or worse.

`main` takes a pull request only once both checks pass.

**Dependencies** are kept current by Dependabot (`.github/dependabot.yml`), for the packages, the GitHub
Actions and the server's Docker image. A fix for a known vulnerability arrives as a pull request as soon as
the advisory is out. Routine updates come once a month, and only once a release is a week old: a hijacked
release is usually found and pulled before then. The actions in the workflows are pinned to commits.

**pnpm** has guards of its own. It runs no install scripts: `allowBuilds` in `pnpm-workspace.yaml` turns
down the three packages that ask, and all three work without them. And `trustPolicy` there refuses a release
published with less proof of origin than the ones before it, which is how most hijacked npm packages have
shipped.

**The room server** trusts nothing a client sends. It acts only for the player whose unit's turn it is,
keeps power, walking and the angle within what the rules allow, fires a special only once it's charged,
and runs every shot itself. Rooms are private, so the 4-letter code is the only way in, and a client that
sends more than 120 messages a second is dropped. Online, a browser on any site but the game's own is
turned away before a room is made, and at most 10 rooms are open at once (see "The room server"). The
Docker image runs the server as an unprivileged user. It stores nothing: names live in memory for as long
as the room does.

The origin check only stops browsers. A script can send any `Origin` it likes, so the server treats every
client as a possible script and limits what one can use up instead. Each lobby change goes to every
player, so the lobby is sent at most 10 times a second however fast it changes, and a room nobody has
played in for 10 minutes closes. Each address may ask the matchmaker (create, join by code, reconnect) at
most 10 times in 10 seconds, which makes guessing a room code take about a day, and keep at most 2 rooms
open, so one machine can't hold all 10. An IPv6 address counts by its /64, since one machine usually has
all of it. The address is the `X-Real-IP` header Railway's edge adds, checked on the live server (see "On
Railway"). A request without it, as on a laptop, isn't limited this way. Players behind one shared
address, such as a school network or a phone carrier, share these limits.

**On GitHub**, these are set in the repository's settings, not in any file:

| Setting                         | Value                                                                               |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| Merging                         | merge commits only; the branch is deleted once merged                               |
| Rule on `main`                  | changes only through a pull request whose checks pass; no force-push, no deletion   |
| Actions                         | GitHub's own actions only, pinned to a commit; a pull request from a fork waits for approval |
| Dependabot                      | alerts and security updates                                                         |
| Code scanning                   | CodeQL, default setup                                                               |
| Secret scanning                 | on, with push protection: a push that contains a key or a token is refused          |
| Private vulnerability reporting | on, as `SECURITY.md` explains                                                       |

The owner can still merge a pull request past a failing check, for an emergency such as an outage of
GitHub Actions, but nobody can push to `main` directly.

To report a vulnerability, see [`SECURITY.md`](SECURITY.md).

## License

Copyright © 2026 Farul Ivan. All rights reserved.

The code is public so it can be read and its history followed, but it isn't open source. Beyond what
GitHub's terms allow for every public repository (viewing it, and forking it on GitHub), no permission is
given to copy, change or redistribute any part of it.

The fonts come through their `@fontsource` packages: Patrick Hand under the SIL Open Font License 1.1,
and Permanent Marker under the Apache License 2.0.
