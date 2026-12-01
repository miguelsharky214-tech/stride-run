# Stride Run · Philippine Adventures (v2.0)

*Move. Play. Explore.* A free, body-controlled running game for families and people working from home. You run through a Filipino countryside journey toward **Mount Kanlaon** using only your body in front of a camera.

### New in v2.0
- **Mount Kanlaon map:** six journey sections, each with a toast and a first-visit landmark bonus: Sugarcane countryside → Barangay San Isidro → Tropical grove → Riverside crossing → Kanlaon foothills → Mount Kanlaon viewpoint. The track repeats after the viewpoint. Landmarks you've reached are saved to your player card.
- **New runner:** a Filipino adventurer seen from behind, with ponytail, headband, backpack and sneakers. Running, jumping, sliding, smashing and cheering are animated and blend smoothly.
- **Filipino scenery** (all original artwork): sugarcane, coconut, banana and mango trees, bahay kubo, sari-sari stores, jeepneys, tricycles, carabao, egrets, waving villagers, banderitas, bamboo fences, bridges and the Philippine flag.
- **Obstacles:** fences and sacks to **jump**; banderitas, fiesta arches and branches to **squat** under; bamboo crates and boxes to **smash**; carts, fruit stands, parked trikes and road barriers to **dodge** (these can't be smashed).
- **Collectibles:** sun coins, and **golden mangoes** that float in the air (jump to grab them).
- **Power-ups** (renamed): **Mango Magnet**, **Agimat Shield**, **Golden Piaya** (double points) and **Amihan Slow-mo**.
- **Combos:** each obstacle you clear adds to your combo. Every 5 in a row raises the multiplier (up to ×3), with cheers like *Galing!*, *Sige pa!* and *Kaya mo 'yan!*. A hit resets it.
- **TV HUD:** big score, best, coins, combo, time, next destination, a route-progress bar, lives, the last move detected and a camera-status dot.
- **Music & sound:** a light kulintang- and bamboo-style loop (made in the browser, no downloads) plus new sound effects.
- **Settings** (main menu → ⚙ Settings): Map (Mount Kanlaon / Classic), Graphics (Auto / Low / Medium / High), Music, Sound effects, Reduced motion (no shake, speed lines or confetti) and Performance info (also F2). **Auto** graphics lowers detail if the frame rate drops and raises it again when there's headroom.
- **Fairer tracks:** patterns are made from a seeded random generator, with no triple repeats, a recovery row after two hard rows, and an easy tutorial opening.
- **Low-light hint:** if the room is too dark, the camera check suggests turning on a light.
- A few subtle **iWarehouse** nods hidden in the barangay (a store sign, a jeepney sticker, a passing van), using the official logo.
- **Race modes (time attack):** **Race to Mt. Kanlaon** (1.2 km, from the sugarcane fields to the viewpoint) and a **400 m dash**. Your speed comes from effort: pump your arms and run in place. The faster you move, the faster the runner goes; slow down and it walks, then stops. About 6 moves a second (arm swings plus steps together) is full speed. Obstacles don't cost lives in a race, but a hit makes you stumble and slows you for a second. Your best run comes back as a see-through **ghost** to race against, with a live "Ghost +1.2 s" timer and a marker on the progress bar. Race times have their own family leaderboards, and the fastest time ranks first.
- **Negros route preview (`negros.html`):** a 60-second playable preview of the sugarcane countryside with **upgraded graphics**. It has a painted volcano-and-sky backdrop, a warm asphalt road with dirt shoulders, reusable sugarcane rows and bamboo fences that stream past, striped road barricades and amber gem pickups, and a kid runner with a yellow backpack and a smoother run cycle. Camera tracking, moves, scoring and the results board work exactly as in the main game. Press **🎨 Upgraded / Original** (or **G**) at any time, even mid-run with the camera on, to compare the two looks on the same device. Both looks use the same positions and collision rules: a recorded 60-second run scores identically in both.
- **Playing on a phone (close-up view):** when the game runs on a phone held upright, the camera moves in just behind your avatar (over the shoulder), so the road fills the screen. **The avatar's arms, head and shoulder tilt copy your camera live**; its legs keep running by themselves. It's mirrored, so raising your left hand raises the avatar's left arm, like seeing yourself from behind. A red glow at the edges means the carabao is close behind. Change it in Settings → View: Auto (close-up on phones and upright screens), Runner, or Close-up.
- **Seat mode (new default for new players):** play sitting down, with the camera seeing you from head to chest or waist. Lean your head and shoulders to change lanes, raise both hands to hop hurdles and smash crates, dip your head to duck, and pump your arms to run (in *Pump arms to run*, Carabao sprint and the races). It's the first choice when a new player sets up, and you can switch any time between **Seated / Small space / Standing** in Game settings or Settings.
- **Head duck (new default):** to get under banderitas and branches, just dip your head and shoulders down quickly. To duck with a real knee squat instead, turn on **Full squat to duck** in Game settings for each player.
- **Runaway carabao chases:** every couple of minutes a carabao charges up behind you and the road clears for a straight sprint. **Pump your arms like a sprinter** (or press **J K J K** on the keyboard): about 3 arm swings a second pulls away, and slowing down lets it catch up. Survive the 18 seconds to get the *Nakatakas!* escape bonus. If it catches you, it bumps you, which costs one hit. You can turn chases off in Settings.
- **Carabao sprint mode:** a 4-minute interval workout with five 20-second chases and 20-second breathers in between. **Your arms set your speed the whole game:** no pumping is a slow jog, and a real sprint arm swing (about 2–3 pumps a second) is about 1.6× speed or more. A live km/h meter, speed lines, a wider "camera rush" view and a sprint pose show how hard you're going. Pick it in Game settings. It has its own family leaderboard.
- **iWarehouse hidden gems & store coupon:** an orange gem hides in each of the first five sections. Some float above a hurdle row (be in that lane and jump), others are inside a crate (hands up). Each gem is worth +100. Finding **all 5 in one run** (+500) unlocks an iWarehouse coupon: **₱100 off a purchase of ₱10,000–₱19,999, ₱200 off ₱20,000 and up** (₱200 maximum). It's one per device per month, and the gems take about 3 minutes of running, so they need a 5-min or Endless game. See "iWarehouse coupons" below to switch it on.

The previous version is kept unchanged on the `v1-baseline` branch. **Classic** in Settings brings back the original look.

---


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
  - **Mango Magnet** (8 s): pulls coins and mangoes from every lane.
  - **Agimat Shield** (20 s): absorbs one hit.
  - **Golden Piaya** (10 s): everything scores ×2.
  - **Amihan Slow-mo** (6 s): the world slows down.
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
**Testing without moving:** use the keyboard: ← → for lanes, ↑ or Space to jump, hold ↓ to duck, H to smash, J and K in turn to pump your arms (sprint), R for one march step, N to skip a stretch. P pauses, Esc goes back to the menu.

## Tips & troubleshooting

**Choppy picture or late moves on a laptop?** In the game: Settings → *Smoother on laptops*.
1. Plug the laptop in.
2. In Chrome, go to Settings → Performance and turn Energy Saver off, or set it to 20% battery only. When it's on, Chrome limits games to about 30 fps.
3. In Windows, go to Settings → System → Power & battery → Power mode → **Best performance**.
4. On laptops with two graphics chips, go to Windows Settings → System → Display → Graphics → Chrome → **High performance**.
5. Make sure Chrome's "Use graphics acceleration when available" is on.

F2 shows fps, render size, power state and body-tracking speed. The game now draws at most 60 fps, even on 120 Hz screens, and caps its render resolution on very sharp screens. Auto graphics starts one step lower when the laptop is unplugged.

- **Reactions feel late:** good light helps the most, since the camera tracks faster and more steadily in a bright room. The game also gives you a short grace moment: a jump, squat, lane change or smash that comes a fraction of a second late still counts.
- **Moves trigger too easily or not at all:** on the phone, change **Sensitivity**. Low needs bigger moves, High needs smaller moves (good for kids). The dashed lines on the phone preview show the thresholds. Get your shoulders above the yellow line to jump, below the blue line to squat, and past a white line to change lanes.
- **Left and right are reversed:** tap **Swap left/right** on the phone.
- **The game keeps pausing:** it pauses on purpose whenever the camera loses sight of you. Step back so your whole body is in frame, and use a bright room without strong light behind you.
- **The player moved or someone else is playing:** tap **Recalibrate**. The phone also recalibrates by itself if nobody is in view for 4 seconds.
- **"TV not found"** on the phone: check that the code matches the TV. Reload the TV page if needed; the code changes each time the page loads.
- **The phone and TV won't connect** (rare, usually on strict office or school networks): put both on the same home Wi-Fi.
- **Back camera:** tap **Switch camera** to use the phone's back camera, which usually has a wider view. You don't need to see the phone screen while playing.
- The phone screen stays awake while the controller is open.

## World leaderboards (optional, free)

The 🌍 World tab and the Virtual Marathon's "World this week" share scores and distances between everyone who plays your link. They need a small free database (about 5 minutes):

1. Create a free project at https://supabase.com (any name; region Singapore is closest to the Philippines).
2. Open **SQL Editor → New query**, paste all of `supabase/world.sql` and click **Run**.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon public** key.
4. In `src/config.js` set `supabaseUrl`, `supabaseKey` and `worldBoard: true`, then run `python3 build.py`.

The anon key is meant to be public (it sits in every web page that uses Supabase); the table rules only allow reading and adding rows. Nothing is posted automatically: a player taps **Post to world board** on the results screen, which publishes their name and score or distance. Marathon runs can only be posted from camera runs of 100 m or more. Anyone can post to a public board like this, so treat it as a fun board rather than a cheat-proof one.

## iWarehouse coupons (setup, about 15 minutes, free)

Until this is set up, a player who finds all 5 gems sees a coupon marked **PREVIEW ONLY · not valid in store yet**, so nobody can get a discount before you're ready.

**Why a database?** The game is a public website, so anything inside it can be read by anyone. The 1,000 real codes therefore live in a free Supabase database. The game can only ask it for *one* code at a time, and staff check and use codes on a separate page with a PIN. The discount is calculated by the database from the purchase amount.

1. Create a free project at https://supabase.com (or reuse the World leaderboard one).
2. **SQL Editor → New query:** paste all of `supabase/coupons.sql` and click **Run**.
3. **SQL Editor → New query:** paste the private file **`stride_run_coupons_seed.sql`** (sent separately; it contains your 1,000 codes) and click **Run**. It should show `UNISSUED | 1000`. **Never upload that file or the CSV to GitHub or the website.**
4. Add a staff PIN for each branch (6+ digits), for example:
   ```sql
   insert into public.staff_pins (pin_hash, label) values (extensions.crypt('482913', extensions.gen_salt('bf')), 'SM North EDSA');
   ```
5. **Project Settings → API:** copy the **Project URL** and the **anon public** key into `src/config.js` (`supabaseUrl`, `supabaseKey`). If you have one, also add your DTI sales-promo permit number and promo period there. Then run `python3 build.py` and upload the pages.

**At the counter:** the customer shows the coupon, either on the TV or on their phone after scanning the QR code. Staff open **`staff.html`**, enter the PIN, the branch, the code and the purchase amount, then tap **Check** and **Redeem**. The page says exactly how much to take off: ₱100, ₱200, or "below ₱10,000". A code can only be used once, and expired or reused codes are refused.

**Limits** (change them in the SQL Editor): one coupon per device per 30 days, 30 coupons a day for everyone together, and each coupon is valid for 30 days. `update coupon_settings set active = false;` pauses the promo. `select status, count(*) from coupons group by status;` shows how many are left, and **Table Editor → coupons → Export to CSV** gives the full redemption log (number, code, status, reward, issued, redeemed, branch).

Good to know:
- A determined person could fake a "5 gems" win in the browser, or clear their browser to get another code. The daily cap limits how fast codes can go, and every code still needs a real purchase of ₱10,000 or more at the counter.
- In the Philippines, sales promotions with discounts generally need a DTI sales-promo permit, and ads should show "Per DTI Fair Trade Permit No. …". Check with DTI before launching. The permit number field in `src/config.js` prints it on every coupon.

## How it works (for the curious)

- The tracking code (built into both pages) uses Google's **MediaPipe Pose Landmarker** to find 33 body points in each camera frame, entirely on the device doing the tracking (phone or laptop). It only needs your head and shoulders. First you hold still and it records your normal shoulder height, position and width (S). After that it compares every frame to that baseline:
  - **Jump:** shoulders rise about 0.2 S, or start rising fast (that fires a frame or two earlier).
  - **Squat:** shoulders drop about 0.45 S, or start dropping fast.
  - **Head duck (default):** the nose dips about 0.38 S below where it is when you stand. A small nod doesn't count.
  - **Lane:** shoulders move 0.65 S sideways (0.32 S in small-space mode). Hysteresis keeps it from flickering at the edge.
  - **Hands up:** both wrists go above your head.
  - **March steps:** alternating knee lifts, or the shoulder bounce if your knees aren't visible.
  - **Arm pumps (sprint):** the higher hand switches sides with a real swing (about a third of a shoulder width either way). Hands and elbows are followed separately, so pumps still count when your hands swing out of the bottom of a laptop camera's view. Both hands moving together doesn't count.
  - **Stretch poses:** arm and hand positions relative to your shoulders and head (reach up, side bends, arms out wide, arm across the chest).
  - The baseline slowly follows you, so stepping a little closer or farther away doesn't break it.
- Only tiny messages like `{type:"jump"}` go from the phone to the TV. They travel over a direct peer-to-peer WebRTC link set up through PeerJS's free public matchmaking server. **No video leaves the device.**

## Files

- `index.html`: the TV/laptop game, complete in one file (works even when opened straight from the zip)
- `phone.html`: the phone controller, also one file
- `src/`: editable source. `motion.js` is the body tracker, `world.js` draws the Mount Kanlaon world, `runner.js` draws the runner, and `assets/` holds images that get built in. Run `python3 build.py` to rebuild the two pages after changing anything in `src/` (or `python3 build.py some/folder` to build into another folder).
- `negros.html`: the 60-second Negros route preview with the Original ⇄ Upgraded graphics switch (built from `index.html` plus `src/negros.js`)
- `coupon.html`: shows a player's coupon on their phone (opened from the QR code on the TV)
- `staff.html`: iWarehouse staff page to check and redeem coupons (needs a staff PIN)
- `supabase/coupons.sql`: the coupon database (tables, limits and the claim / check / redeem functions). It contains no codes.
- `src/config.js`: Supabase URL and key, and the DTI permit number. Rebuild after changing it.
- `v2/`: the v2.0 preview build, while it's being reviewed.

#### Painted art for the Negros preview
`negros.html` loads painted images from `negros-assets/` (source: `src/assets/negros/`). Each image replaces its code-drawn piece, and anything missing keeps the code art. Gameplay never reads pixels. The current set was made with the prompts in `docs/ART_PROMPTS.md`. To swap in new art, put the 12 PNGs in a folder and run `python3 tools/prep_negros_art.py <folder>`, then rebuild. The prep script trims and resizes each image to WebP, aligns the runner frames on one ground line, and finds the backdrop's horizon and summit (`art.json`). The painted runner shows in the normal view. The phone close-up keeps the code-drawn kid, because it mirrors your arms and head live.

#### Automatic lag rescue and move sensitivity
- **Body tracking rate adapts.** When a body check takes over 14 ms (slow graphics chip), the game checks you 20 times a second instead of every camera frame. Over 30 ms (processor fallback), it checks 15 times a second. Lanes, hops, ducks and arm pumps were tested at both rates.
- **Rescue scale.** On Auto graphics, if Low quality still runs under 40 fps, the game lowers its render resolution step by step (down to 60%) and caps body tracking at 20 Hz. Both come back when it runs smoothly again. F2 shows `scale` and `(max N)` while this is active.
- **Move sensitivity per player.** The camera setup screen and Settings offer *Big moves only / Normal / Small moves count*. It is also sent to the phone camera.

#### 3D preview (`3d.html`)
The same game drawn in real 3D with Three.js, in a bright cartoon style: a road that bends away over the horizon, sugarcane rows, bamboo fences, palms, a kubo and the volcano.
- **Play:** `/v2/3d.html`. Press **G** or tap **🧊 3D** to switch between 3D and 2D mid-run.
- **Gameplay is unchanged.** Lanes, hits and scoring come from the game loop; a seeded 2-minute run scores identically in 3D and 2D. Labels, particles and effects are drawn on a see-through 2D layer and placed through the 3D camera, curve included.
- **Placeholders:** the kid and every prop are built from simple shapes. `docs/MESHY_GUIDE.md` explains how to make the real models (GLB) for them.
- **Speed:** about 110k triangles and 140 draw calls at High. If Low quality at its lowest render scale still can't hold 40 fps, the game switches back to 2D by itself. If WebGL isn't available, it plays in 2D.
- **Three.js:** a trimmed r187 bundle, `src/vendor/three-lite.mjs` (MIT licence, 545 KB, about 140 KB gzipped), rebuilt with `tools/build_three.sh`. It is loaded only by `3d.html`.
- **Not yet in 3D:** the phone close-up view (3D always uses the behind-the-runner camera), the race ghost and finish line (still 2D overlays), and the other Kanlaon route sections.

#### Negros Heritage Run (six-minute virtual route) and the 90-second preview
A scenic workout mode on `/v2/` (mode card **Negros Heritage Run · 6 min**). The same route runs in `/v2/negros.html`, four times faster.

| Active time | Stop | Light | What happens |
|---|---|---|---|
| 0:00–0:40 | Silay | sunrise | Heritage houses with a banderitas strand, a pothole in one lane, then the plaza opens on San Diego Pro-Cathedral |
| 0:40–1:20 | Talisay | morning | Tall cane, one cut-cane bundle to sidestep, a break in the cane reveals The Ruins across a lawn |
| 1:20–2:35 | Bacolod | midday | Two barricades on the approach, then the bandstand and San Sebastian Cathedral, an inasal stall, the MassKara dancer and spectators under three strands, and the Capitol lagoon across the water (all clear) |
| 2:35–3:25 | Bago via Ma-ao | afternoon | A Ma-ao sign, rice paddies, irrigation canals and big shade trees; a farm bridge with the **middle** lane damaged |
| 3:25–4:15 | La Carlota | late afternoon | Paddies turn to cane, the old cane locomotive, a pothole, and the plaza checkpoint under one strand (clear) |
| 4:15–5:05 | La Castellana | sunset → dusk | A low branch to duck or sidestep; the cane drops away to show Mt. Kanlaon on a coral horizon; the sky cools to violet and stars appear |
| 5:05–5:45 | Kanlaon foothills | starlit night → predawn | Fireflies between dark trunks, then a timber bridge with the **left** lane damaged (warning sign, chevrons and moonlit edges); stars fade and a gold strip widens |
| 5:45–6:00 | Canlaon City | next morning | Produce stands, a finish strand and the finish line (clear); the summary shows all seven stops |

**How it works**
- **Active clock.** Everything is staged on the active workout time `g.t`, so pausing, or the camera losing you, freezes the journey and the music. Places sit at a planned world position (`rt / k × 8.5 units`), so scenery, landmarks, obstacles and bridges always line up.
- **Distance, steps and moves** come from the game's existing measurement logic.
- **Every obstacle fills a single lane,** so sidestepping (or leaning, seated) always gets past. A sidestep-only keyboard-style run finishes with 0 hits. Each obstacle spawns about 7 s ahead, giving more than 2.5 s of warning.
- **Bridges:** the damaged lane value drives the gap tiles, the warning sign and chevrons, and the collision blocks. The deck tiles are un-warped once and laid per lane.
- **Light:** sky, horizon and world tints are interpolated smoothly. Labels, the HUD, lane edges, bridge edges and warning chevrons are drawn on a separately lit layer that never paints over the runner. The star field is drawn once, masked to the sky. There are up to 12 fireflies, outside the lanes. Reduced motion keeps the flags and stars still and the fireflies steady.
- **Art:** `src/assets/negros/` holds the kit's 14 WebP files plus four cut from the landmark atlas: `cathedral_silay`, `church_bacolod`, `locomotive` and `produce_stall`. The game loads the base set and the current and next stage's images on demand, from `negros-assets/` next to the page.
- **Music:** "Talisay Fields Jog" (6:00, `negros-assets/talisay_fields_jog.mp3`) follows the active clock and pauses with the game. The preview plays the first 90 s and fades out. If a browser blocks autoplay, the built-in music plays instead.

## Stride Run V4 (`/v4/`)
`build.py` also writes `out/v4/`: the same game with `SR_EDITION = "v4"`, titled **Stride Run V4**. Version 1 (site root) and `/v2/` are not changed by it.

**Launch:** open `https://miguelsharky214-tech.github.io/stride-run/v4/` (or, locally, `python3 build.py out && cd out && python3 -m http.server 8000`, then `http://localhost:8000/v4/`). Pick a player, then **Negros Heritage Run · 6 min** (the default) or **Quick Negros route · 90 s**. Keyboard: ←/→ change lane, ↑/Space jump, ↓ duck, H hands up (smash), J K J K pump arms, Esc pause. With a camera, the v1/v2 body moves are used: step, jump, squat, hands up, arm pump.

**The route (active time, Silay → Canlaon City, 118 virtual km):**

| Time | Stop | What you see and do |
|---|---|---|
| 0:00 | Silay · sunrise | start beside Silay Public Plaza with San Diego Pro-Cathedral on the right (in view from the first frame); a road lined with mature trees; then cane on both sides; 12-coin mission |
| 0:24 | Talisay | Talisay City shops on both sides, cane again, then a gap in the cane on the left shows The Ruins across its lawn; 2 clean moves |
| 0:46 | Bacolod · midday | Capitol Park and Lagoon on the right (path, lawn, rectangular pond, trees, the Capitol beyond), the plaza and bandstand, San Sebastian Cathedral, then MassKara blocks with dancers, banderitas and inasal grills on both sidewalks (running lanes clear: golden mangoes only); out of town through cane, shops build toward Murcia |
| 1:31 | Murcia | public market street, fruit stands, foothills behind; carabao chase from Normal |
| 1:55 | Ma-ao | flat rice paddies, canals, big trees, an adult carabao and calf at the paddy edge, farm bridge with a missing plank marked early |
| 2:21 | Bago City | town, plaza gate, then the long Bago bridge (2:28): brown river both sides, low rails, yellow median, lamps, a coin pace line, no obstacles |
| 2:46 | Valladolid | rails end, an avenue of trees, then the sea opens on the right: seawall, red-roof houses and palms on the left, Guimaras faint on the far-right horizon; no obstacles for 24 s+; arm-pump mission (carabao chase here on Hard) |
| 3:34 | La Carlota | cane, cane carts to dodge, plaza; the runaway carabao (every intensity) |
| 4:04 | La Castellana · sunset | public market (smash 3 crates), Mandayao Falls framed by dark foliage, the giant cross at Mandayao Panorama Park, cane drops away to show Kanlaon at a coral sunset; obstacle-free |
| 5:05 | Kanlaon foothills · night | stars in the canopy, fireflies away from the lanes, timber bridge with a marked gap; fades toward dawn after 5:35 |
| 5:45 | Canlaon City · dawn | produce stalls, Welcome to Canlaon City gate, finish under banderitas; the last 15 s are clear, then the summary |

- **Road signs:** a white place-name sign at each town, and green distance signs before it ("Bago City 8 km · Canlaon City 77 km").
- **Gradually faster:** the pace builds steadily by stage, up to +45% near the foothills, with an easier stretch on the bridge and the coast and a calm finish. A pace keeper keeps places on time, including through chases.
- **New players:** one tap on "Play now" starts the 90-second Quick route with keyboard or touch, with no warm-up before the first game. The first time each obstacle comes at you, the game slows down and shows the move ("JUMP! Swipe up"). After the run: "Full 6-minute run" and "Play with your body" (name, camera and moves tutorial).
- **Challenge:** the centre lane is blocked more often; Normal and Hard add occasional full-width rows (all hurdles or all banderitas, announced early) and, in the second half, two-row combos (jump then duck, move then smash). Obstacle rows stay at least 2 s apart. Standing camera players squat to duck by default, and jogging in place doubles the distance points (in the free modes it also adds up to 15% speed). Easy missions ask for about 70% of the count.
- **Challenge a friend:** after a run, "📣 Challenge a friend" makes a score card (picture) and a link. Share opens the phone's share sheet (Messenger, Facebook, Viber…); Save picture and Copy link also work. The link (`/v4/?vs=…`) carries only the player name, score, mode and intensity. A friend who opens it sees "▶ Take the challenge", plays the same mode and intensity with a "Beat 4,242" target beside the score, and gets "You beat Mia by 58!" or "Mia wins by 14. Try again!" at the end, then can challenge back.
- **Daily challenge and streaks:** the menu shows today's challenge, the same for everyone that day (a 7-day cycle: Coin rush, Mango day, Jump day, Clean run, Carabao day, Weave day, Star day). It's played on the 90-second Quick route, and any Quick route run that day counts. Finishing it keeps a 🔥 streak going (today or yesterday counts). Outfits unlock as you go and are drawn on the runner: 👒 Salakot hat (first daily), 🎭 MassKara crown (3-day streak), 🐃 Carabao horns (7 days), 👑 Golden crown (14 days). The newest outfit is put on automatically; pick any unlocked outfit on the menu.
- **One-page start:** the first screen is the whole start: a big ▶ PLAY, a game chip (Challenge, Virtual Marathon, Daily challenge, Quick route, Heritage Run, Carabao sprint, More modes) and Touch/Keys ↔ 📷 Body. No scrolling on phones (checked at 360×640 and up). The last player is used automatically (a name chip switches player); "Scores & more" opens the full menu. Play shows within half a second: the body tracker (several MB) downloads in the background, and only a camera run waits for it. With Body, the camera sets up during the 3-2-1: the countdown holds at 3 with a checklist (body tracker ready → camera on → finding you, with a hold-still bar), the camera picture is big in the middle, and after 10 s a "Play without the camera" button appears. While the camera starts, the picture shows an animated card instead of a black box. Pages that still scroll (options, settings, camera check) keep their main buttons pinned at the bottom. The warm-up no longer runs before a game unless it's switched on in the options.
- **Teaching moves:** the slow-motion card ("JUMP!") now credits the move you make for that obstacle; before, full speed came back the moment you jumped, so a jump made on the card had landed before the barricade arrived and you hit it. A jump that lands up to 0.2 s before a hurdle also counts. When you do hit something the big word is "OUCH! −1 ♥" with "Next time: JUMP" underneath, so a red "JUMP!" no longer appears at the moment of the hit.
- **Keep moving (Challenge):** after the first 30 s every obstacle row blocks the lane the previous row left open (where you most likely are), so you step, jump, squat or smash about every 2.5 s and the open lane keeps moving; a zigzag coin trail (with a golden mango) leads from the last open lane to the next. Breathers are single obstacles rather than coin-only rows; the MassKara festival stays clear.
- **Sound:** the first tap on the start page turns the sound on and the song plays there at 60% volume (and on the results); in the run it's full volume. A hit plays a cartoon bonk and dips the music for a moment, then a two-note "life lost"; game over plays a falling gong jingle (kulintang-like), with the music quiet for it.
- **Fewer, riskier pickups:** about 60% fewer coins and golden mangoes than before (a 3-minute Challenge: 290 instead of 770). Most coins now arc over a hurdle (only a jump gets them) or sit just behind a bar or crate, so dodging into the free lane is safe but pays little; golden mangoes come about one row in three. Missions follow: Silay 6 coins, Bacolod 5 golden mangoes, Murcia 7 coins, Bago 9 coins.
- **Moving obstacles by area:** chickens dart across in Talisay, Ma-ao and La Carlota and watermelons roll off the market stalls in Murcia, Bago and Canlaon City (jump them); a macaque scampers out and sits in a lane with a banana near Mandayao Falls and Visayan spotted deer cross in the Kanlaon foothills (change lane). They come every 15–20 s after the opening, usually heading for your lane, with a label on the road ("CHICKEN! JUMP"). They are never smashed: a touch costs a life. In the Challenge, rows come about every 2 s after the first 30 s (sooner each lap).
- **Challenge is the default (3 lives):** "Play now" and new players start the Challenge: the Silay → Canlaon City route on a loop, Subway-Surfers style. Every hit costs a life, three hits and it's game over; each lap starts back at Silay 12% faster (+500 points per lap). Missions and carabao chases stay; a lost chase costs a life. The results show where you got to ("Reached La Carlota on lap 2"), and the score is the record to beat (family board, Challenge tab, and challenge links). Existing players are moved to the Challenge once. The gentler modes (Quick 90-second route, 6-minute Heritage Run with missions, Endless and the workouts) are under "More modes"; the daily challenge still uses the Quick route.
- **Music:** "Bacolod Street Festival" (6:00, starts calm, MassKara drums later) is the default song in every mode. Pause → tap the music button to switch: Bacolod Street Festival → Coastal Morning Jog → Talisay Fields Jog → built-in beat → off (remembered on the device). The songs' loudness is evened out in the game. On the route the song follows the route clock; in other modes and the marathon it loops.
- **Camera follows you:** if you drift to a more comfortable spot while playing, the tracker slowly re-centres (about 2.5 s) whenever you stand still: in the centre lane your new spot becomes the centre; in a side lane you stay in that lane. Near the edge of the picture a yellow hint says which way to move ("Move to your left ⬅"), and if you leave the picture the pause message says which way to come back.
- **Messages never overlap:** the HUD boxes, chase panel, landmark toast, big words, teach card, nudge, camera hint and touch help are laid out together from their real sizes on every screen (checked at phone, big phone, landscape phone, tablet, laptop and desktop sizes); the big words and the nudge wait while a new move is being taught.
- **Virtual Marathon (from Facebook feedback):** a menu card opens the start screen: choose 1, 3, 5, 10, 21.1 or 42.2 km, then a live check that the camera sees you from head to knees (Start stays off until it does). Jog in place in front of the camera; each step counts. The chosen distance is spread over the whole Negros route, so Silay is 0 km and Canlaon City is your goal; stop jogging and the runner stops. The HUD shows km, live pace, steps and calories; the results show moving time, average pace, steps, cadence, calories (estimates) and km splits. Runs are kept per player on the device: this week, this month, all-time, best km, recent runs, and a family "this week" ranking. Add height and weight in the card for better step length and calories (kept on the device only). Missions and carabao chases are off; light obstacles and mango trails stay. Phones need the camera; a laptop keyboard can practise with R (not posted). With the world board switched on, camera runs of 100 m or more can be posted, and the card shows the world's top distances this week.
- **Stage looks:** coconuts and fishing nets by the sea; logs, rocks and branches in the forest (same moves).
- **Phones:** the carabao is drawn in the close-up camera too; Auto quality starts on Medium on phones and remembers what worked; HUD text is at least 13 px; the chase box says "Tap PUMP fast" on touch; the music file is 2.9 MB and streams.
- **Obstacles all the way:** only the start, the finish line and the MassKara blocks are clear. The views (the long bridge, the coast, the falls and sunset) get lighter rows: one obstacle at a time, further apart.
- **Touch controls (phones and tablets):** swipe left/right to change lane, up to jump, down to duck; tap ✋ SMASH to smash crates and 💪 PUMP fast in a chase. Choose "No camera? Play with touch controls" when setting up a player; the tutorial teaches the swipes.
- **Every row leaves a sidestep lane.** Jumps, ducks and smashes earn bonus points, but you can always step around. Warnings appear about 2.5 s ahead.
- **Cane carts** (wooden carts loaded with cut sugarcane) are lane blocks: move around them. They can't be smashed.
- **Missions and stars:** one mission per stop (Silay 12 coins · Talisay 2 clean moves · Bacolod 8 golden mangoes · Murcia 12 coins · Ma-ao no hits on the farm bridge · Bago 16 coins on the long bridge · Valladolid 30 arm pumps · La Carlota outrun the carabao · La Castellana smash 3 crates · night bridge no hits). Each stop scores up to 3 stars, 30 in all.
- **Intensity:** Easy, Normal (the default) or Hard. Carabao chases: La Carlota on every intensity, Murcia from Normal, Valladolid on Hard.
- **Quick Negros route (90 s):** the same route, light and landmarks, compressed, with fewer obstacles.
- **Art:** `carabao_chase.webp` is a 4-frame rear-view gallop (1024×256) for the chase; `carabao_roadside`/`carabao_calf` stand in Ma-ao; `coastal_house` and `seawall_post` line Valladolid. Assets load per stage, and the next stage is preloaded.

### Earlier v4 notes
`build.py` also writes `out/v4/`: the same game with `SR_EDITION = "v4"`. Version 1 (site root) and `/v2/` are not changed by it.
- **Painted Negros look in every mode:** the kid, cane, fences, barricades and sky.
- **The six-minute Negros Heritage Run comes first.** Mode cards, in order: Negros Heritage Run · 6 min, Quick Negros route · 90 s, then the v1/v2 modes (Endless, 2- and 5-minute workouts, Race to Mt. Kanlaon, 400 m dash, Carabao sprint). Leaderboard tabs follow the same order.
- **Intensity (per player, on the play-options screen and in Settings):**
  - **Easy:** every obstacle has a sidestep path. The gem rows are a single hurdle, and the only must-do is pumping your arms in the carabao chase.
  - **Normal:** the full v1/v2 mix: jumps over barricades, ducks under bamboo gates, hands-up crate smashes, lane blocks, mango arcs and power-ups.
  - **Hard:** faster (10.8 vs 9.5 units/s), denser, and a third carabao chase.
- **Challenges on the route:**
  - a mission at each stop: Silay 20 coins · Talisay 4 clean moves · Bacolod 8 golden mangoes · Ma-ao no hits · La Carlota outrun the carabao · La Castellana smash 3 cane crates · night bridge no hits (counts for Canlaon City);
  - stars: 1 for each stop reached, plus 1 for its mission, plus 1 for no hits, 21 in all;
  - runaway carabao chases (arm pumps): La Carlota on every intensity, Talisay from Normal, Bago from Hard;
  - the five hidden iWarehouse gems;
  - rows that get denser through the route.
  - The MD's recovery windows stay clear: Silay start, cathedral view, festival and lagoon (golden mango trails only), plaza, Kanlaon view, the last 15 s. So do bridge approaches.
- **Pace keeper:** after a chase or slow-mo, the speed eases back until places arrive on time again, so the light, the missions and the landmarks stay in step.
- **Rice paddies:** drawn flat on the ground: flooded fields, rows of young rice and low dikes. The painted paddy picture is used only as a distant view.
