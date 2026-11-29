# Making the real 3D models with Meshy

The 3D preview (`/v2/3d.html`) is built from simple shapes for now. These steps turn our characters and props into real 3D models. Send me the `.glb` files and I'll swap them in. Anything you haven't made yet keeps its placeholder.

**Licence:** check Meshy's plan and licence page before using models in the game. It carries iWarehouse coupons, so it counts as commercial use, which usually needs a paid plan.

## The look (use it in every prompt)

> Bright stylised cartoon game asset, chunky simple shapes, saturated colours, clean hand-painted texture, mobile endless-runner style, Philippine countryside. No text, no logos.

## 1. The runner kid (most important)

Meshy makes the best characters from a front-view picture of the whole body standing in a T-pose.

1. **Make the reference picture in ChatGPT.** Attach the Negros picture and use this prompt:
   > Full-body character design of the kid from the attached image — black spiky hair, red-orange T-shirt, yellow backpack, navy shorts, white socks, dark sneakers — standing in a T-pose, facing the camera, plain white background, bright stylised cartoon 3D game style, whole body in frame, no shadow, no text.
   - Then ask: *"Now the same kid from behind, same pose"*. Meshy's multi-view option uses both pictures and gets the backpack right.
2. **Generate the model.** In Meshy, open **Image to 3D** and upload the front picture, plus the back one if multi-view is offered.
   - Style: cartoon or stylised. Target polycount: **about 10,000 triangles** (lower if there's a slider).
   - Generate a few, pick the cleanest, and check the hands, face and backpack.
3. **Rig it.** Open **Animate / Auto-rig**, choose **Humanoid**, and place the markers (chin, wrists, elbows, knees, groin) if Meshy asks.
4. **Add these animations.** Pick the closest match in Meshy's library, and choose **in place** (no forward movement) wherever that option exists.

   | Name to use | What it is |
   |---|---|
   | `Run` | Running loop (most important) |
   | `Jump` | Jump with legs tucked |
   | `Duck` | Crouch / duck down |
   | `Slide` | Slide or stumble/fall |
   | `Idle` | Standing breathing loop |
   | `Cheer` | Both hands up (used for the seated hop and smash) |

5. **Export** as **GLB** with the animations included, textures 1024 px. Name it `kid.glb`.

## 2. Props (no rig needed)

Use **Image to 3D** with the pictures you already made in ChatGPT (the `Stride_Run_Negros_Art` set), or **Text to 3D** with the description below plus the look line. Export each as **GLB** with 512–1024 px textures.

| File | Picture to use / description | Triangles (max) |
|---|---|---|
| `barricade.glb` | `barricade.png`: orange board with white diagonal stripes on two A-frame legs | 2,000 |
| `duck_gate.glb` | Two bamboo poles with a bamboo crossbar and colourful banderitas flags hanging below | 2,000 |
| `cart.glb` | Wooden farm cart with two big wheels, loaded with watermelons (a lane block) | 3,000 |
| `crate.glb` | Wooden crate with darker frame planks (it gets smashed) | 800 |
| `gem.glb` | `gem.png`: faceted orange gem in iWarehouse orange `#f57e24` | 300 |
| `mango.glb` | One ripe yellow-orange mango with a small leaf | 400 |
| `cane.glb` | `cane_a.png`: one sugarcane clump with arching leaves (hundreds are drawn at once, so keep it light) | **600** |
| `shade_tree.glb` | `shade_tree.png`: acacia / rain tree | 3,000 |
| `palm.glb` | Coconut palm tree | 1,500 |
| `kubo.glb` | Bahay kubo (bamboo hut on stilts, thatched roof) | 2,500 |
| `carabao.glb` | `carabao.png`: grazing carabao. Optional: rig it as **Quadruped** with a `Walk` or `Graze` animation | 4,000 |

The fence posts, road, coins and volcano stay code-made. They're simple, and that keeps the game fast.

## 3. Sending them

Zip the `.glb` files with the names above and upload them here, all together or a few at a time. I'll:
- check and shrink them for speed (and tell you if one is too heavy);
- fix size and facing so they sit exactly on the lanes;
- hook the kid's animations to the moves: run, jump, duck, hit, and seated hands-up;
- publish it to `/v2/3d.html` so you can compare it with the placeholders.

**If a model comes out lumpy** (melted hands, a twisted backpack), regenerate it or try the multi-view option. The kid matters most. A cheap clean-up by a freelancer in Blender is an option if Meshy keeps struggling.
