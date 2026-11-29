# Negros route art: ChatGPT image prompts

Make one image per prompt. Attach the Negros target picture to each chat as the style reference. Save each result under the file name shown and upload them all back. The game picks them up by name, and anything still missing keeps its code-drawn version.

**Paste this style block at the top of every prompt except the backdrop:**

> Use the attached image as the style reference. Stylised hand-painted 3D-cartoon mobile game art with the same palette and lighting as the reference: warm late-afternoon sun from the upper left and soft shading. Output a PNG with a real transparent background (no checkerboard, no white box). Keep the whole object in frame, centred, with empty margin around it. No text, logo, watermark or ground shadow.

| # | File | Size | Prompt (after the style block) |
|---|------|------|-------------------------------|
| 1 | `backdrop.png` | 1536×1024 | *(no style block)* Landscape background painting in the style of the attached image. Show a sky with soft cumulus clouds, the green volcano centred, a line of palms and trees, a small farmhouse, and flat green fields reaching the horizon. Put the horizon (base of the tree line) exactly two-thirds of the way down; below it, only flat far fields. Leave out the foreground: no road, tree branches, sugarcane, fence, people or animals. |
| 2 | `runner_sheet.png` | 1536×1024 | Sprite sheet: 4 columns × 2 rows of equal cells (384×512 each), one pose per cell. Use the same character at exactly the same size in every cell, feet on the same baseline near the bottom of each cell. Show the character from directly behind, camera slightly above, as in the reference. The character is the kid from the reference: black spiky hair, red-orange T-shirt, yellow backpack, navy shorts, white socks, dark sneakers. **Top row, run cycle (one stride):** 1) left foot lands, right arm forward; 2) body low, legs passing; 3) right leg pushes off, both feet in the air; 4) right foot reaching forward. **Bottom row:** 5) jump: airborne, knees tucked, arms up; 6) duck: head and shoulders dipped forward, knees bent; 7) slide: low feet-first slide, one leg out, leaning back; 8) idle: standing, arms relaxed. No shadows, no motion lines. |
| 3 | `cane_a.png` | 1024×1536 | One sugarcane clump as in the reference: 4–5 tall jointed stalks (green-purple, pale rings at the joints) with long arching yellow-green leaves. Side view at eye level. Stalk bottoms cut flat along the bottom edge. |
| 4 | `cane_b.png` | 1024×1536 | Same as `cane_a`, but a different clump: other leaf shapes and a slightly shorter, fuller plant. |
| 5 | `fence_post.png` | 1024×1536 | One upright bamboo fence post, as in the reference, with a rope lashing near the top. Front view, straight, nothing attached. |
| 6 | `fence_rail.png` | 1536×1024 | One long horizontal bamboo pole (fence rail) with joints, side view, spanning almost the full width. |
| 7 | `barricade.png` | 1024×1024 | The road barricade from the reference: an orange board with white diagonal stripes on two orange A-frame legs. Straight front view. |
| 8 | `gem.png` | 1024×1024 | One faceted amber-orange gem like the reference. Straight front view, slight glow on the top facets. |
| 9 | `carabao.png` | 1536×1024 | A Philippine carabao (water buffalo) grazing, head down, seen from the side facing left. Dark grey-purple hide, curved horns. |
| 10 | `grass_tuft.png` | 1024×1024 | A clump of wild roadside grass, bright green with sunlit tips, as on the verges in the reference. |
| 11 | `broadleaf.png` | 1024×1024 | A low roadside plant with broad leaves (gabi/taro style), like the bottom-left plants in the reference. |
| 12 | `shade_tree.png` | 1024×1536 | One complete shade tree (acacia/rain tree), like the top-left tree in the reference: brown trunk and a full, rounded leafy canopy. The whole tree is in frame. |

**Tips**
- If ChatGPT paints a grey-and-white checkerboard instead of real transparency, reply: *"Make the background truly transparent (alpha), not a checkerboard."*
- The runner sheet is the hardest. If the kid changes size or outfit between cells, regenerate. If it keeps failing, ask for the 4 run frames alone first, then the 4 action poses as a second sheet (`runner_sheet_b.png`, same 4×1 cell size).
- I mirror the 4 run frames to make the other leg's stride, which gives a smooth 8-frame cycle.
