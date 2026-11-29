# Stride Run: a body-controlled running game

The game runs in a browser on the laptop that's plugged into the TV. Your phone is the controller: you prop it up facing you, and its camera tracks your body.

| You do | In the game |
|---|---|
| Step left or right | Switch lanes (dodge crates, collect coins) |
| Jump | Hop over the red-and-white hurdles |
| Squat | Slide under the yellow-and-black bars |
| Raise both hands above your head | Smash crates. Also starts and restarts the game |

**Options** (per player, in Game settings):
- **Quick warm-up** (on by default): four short stretches (about 45 seconds) before your **first game of the session** only. **Skip ▸▸** (or Esc) skips it any time, and **Warm up** on the main menu runs it whenever you like. A 40-second **cool-down** is an optional button on the results screen.
- **March to run:** the runner only moves while you march or jog in place. Faster steps make it run faster; stop and it stops. If your knees are in view it counts knee lifts. If not (a laptop webcam usually sees head to waist), swinging your arms as you march works best.
- **Small space:** for a desk corner or a small room. Lean your upper body left or right to change lanes instead of stepping.

**In the game**
- **Levels:** the run starts slowly and speeds up smoothly. Every ~30 seconds you reach a new level (+50 points), a little faster each time, up to level 8.
- **Power-ups** float between obstacles; run into one to collect it:
  - **Magnet** (8 s): pulls coins from every lane.
  - **Shield** (20 s): absorbs one hit.
  - **Double points** (10 s): everything scores ×2.
  - **Slow-mo** (6 s): the world slows down.
- **Pause:** the ❚❚ button, P or Esc. From there: **Resume** (or raise both hands), **Restart level** or **Main menu**.
- **Results** appear right away. **Play again** (or hands up) restarts instantly, with no warm-up.

**Leaderboards** (main menu): Endless, 2-min and 5-min boards, each for **Today**, **This week** and **All-time**. There's a podium for the top three, each player's best score and rank, and a "New personal best!" or "New family record!" celebration. Scores are kept in this browser.

Modes: **Endless** (3 lives), **2-min workout** and **5-min workout**. In the workout modes you can't lose; each hit just costs points. A family leaderboard on the laptop keeps the best scores for each mode.

---

## 1. Put the folder online (one time, about 5 minutes)

Phones only allow the camera on pages served over **https://**, so the folder needs to be hosted. Free options:

- **Netlify Drop** (easiest): go to https://app.netlify.com/drop and drag the `stride-run` folder onto the page. You get a link like `https://something.netlify.app`. It may ask you to create a free account so the site stays up.
- **GitHub Pages**: make a new public repository, upload the 4 files, then go to Settings → Pages → Deploy from branch → `main`. You get a link like `https://yourname.github.io/stride-run/`.

Any other static host works too (Cloudflare Pages, Vercel and so on).

## 2. Play

When you open the game, it walks you through setup like a console game:

1. **Loading screen:** the body tracker downloads (a few seconds the first time). Click or press Enter to start.
2. **Who's playing?** Each family member gets a player card. Pick yours to skip straight to the camera check and the main menu, or choose **New player**.
3. **New players** go through four short steps:
   - **Name:** type your name and pick a runner colour.
   - **Camera:** the laptop camera turns on by itself. Fit your body into the outline until it turns green. To use a phone instead, open "Use my phone as the camera instead" and scan the QR code.
   - **Moves:** choose how much room you have, then practise each move once: jump, squat, left, right, hands up and march.
   - **Game:** pick a mode (Endless, 2-min or 5-min workout) and turn on warm-up, March to run or Small space.
4. **Main menu:** press **Play** or raise both hands. From here you can change settings, practise moves, redo the camera setup or switch player.

Raising both hands works as the Next or Play button on every screen once the camera can see you. Settings and best scores are saved for each player in that browser.

**No phone handy?** Click **Use this laptop's camera instead** on the TV. This works even if you just double-click `index.html`.
1. Allow the camera when Chrome asks.
2. Wait a few seconds the first time while the body-tracking files download (you need internet).
3. **Fit your body into the outline** on the camera preview (head to waist). Follow the hints ("Step back", "Move a little to your left"…) until it turns green, then hold still for a second. The game won't start until you fit.
4. Try each move: the **Move check** chips under the preview light up when a move is detected, and the runner reacts even before you start a game.
**Testing without moving:** use the keyboard: ← → for lanes, ↑ or Space to jump, hold ↓ to squat, H to smash, R for one march step, N to skip a stretch. P pauses, Esc goes back to the menu.

## Tips & troubleshooting

- **Reactions feel late:** good light helps the most, since the camera tracks faster and more steadily in a bright room. The game also gives you a short grace moment: a jump, squat, lane change or smash that comes a fraction of a second late still counts.
- **Moves trigger too easily or not at all:** on the phone, change **Sensitivity**. Low needs bigger moves, High needs smaller moves (good for kids). The dashed lines on the phone preview show the thresholds. Get your shoulders above the yellow line to jump, below the blue line to squat, and past a white line to change lanes.
- **Left and right are reversed:** tap **Swap left/right** on the phone.
- **The game keeps pausing:** it pauses on purpose whenever the camera loses sight of you. Step back so your whole body is in frame, and use a bright room without strong light behind you.
- **The player moved or someone else is playing:** tap **Recalibrate**. The phone also recalibrates by itself if nobody is in view for 4 seconds.
- **"TV not found"** on the phone: check that the code matches the TV. Reload the TV page if needed; the code changes each time the page loads.
- **The phone and TV won't connect** (rare, usually on strict office or school networks): put both on the same home Wi-Fi.
- **Back camera:** tap **Switch camera** to use the phone's back camera, which usually has a wider view. You don't need to see the phone screen while playing.
- The phone screen stays awake while the controller is open.

## World leaderboard (optional, free)

The 🌍 World tab shares scores between everyone who plays your link. It needs a small free database:

1. Create a free project at https://supabase.com.
2. In the project, open **SQL Editor**, paste this and click **Run**:
   ```sql
   create table scores (
     id bigint generated always as identity primary key,
     name text not null check (char_length(name) between 1 and 14),
     score int not null check (score between 0 and 200000),
     mode text not null check (mode in ('endless','w2','w5')),
     level int default 1,
     created_at timestamptz default now()
   );
   alter table scores enable row level security;
   create policy "anyone can read" on scores for select using (true);
   create policy "anyone can add" on scores for insert with check (true);
   ```
3. In **Project Settings → API**, copy the **Project URL** and the **anon public** key. In `src/index.html`, set `const ONLINE = { url: '…', key: '…' }`, then run `python3 build.py`.

Nothing is posted automatically. A player taps **Post to world board** on the results screen, which publishes their name and score. Anyone can post to a public board like this, so treat it as a fun board rather than a cheat-proof one.

## How it works (for the curious)

- The tracking code (built into both pages) uses Google's **MediaPipe Pose Landmarker** to find 33 body points in each camera frame, entirely on the device doing the tracking (phone or laptop). It only needs your head and shoulders. First you hold still and it records your normal shoulder height, position and width (S). After that it compares every frame to that baseline:
  - **Jump:** shoulders rise about 0.2 S, or start rising fast (that fires a frame or two earlier).
  - **Squat:** shoulders drop about 0.45 S, or start dropping fast.
  - **Lane:** shoulders move 0.65 S sideways (0.32 S in small-space mode). Hysteresis keeps it from flickering at the edge.
  - **Hands up:** both wrists go above your head.
  - **March steps:** alternating knee lifts, or the shoulder bounce if your knees aren't visible.
  - **Stretch poses:** arm and hand positions relative to your shoulders and head (reach up, side bends, arms out wide, arm across the chest).
  - The baseline slowly follows you, so stepping a little closer or farther away doesn't break it.
- Only tiny messages like `{type:"jump"}` go from the phone to the TV. They travel over a direct peer-to-peer WebRTC link set up through PeerJS's free public matchmaking server. **No video leaves the device.**

## Files

- `index.html`: the TV/laptop game, complete in one file (works even when opened straight from the zip)
- `phone.html`: the phone controller, also one file
- `src/`: editable source (`motion.js` is the body tracker). Run `python3 build.py` to rebuild the two pages after changing anything in `src/`.
