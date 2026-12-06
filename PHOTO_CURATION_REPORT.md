# Photo Curation Report

Processed **100** source photos from `C:/potato/photos` (0 skipped by ingest filters; all EXIF/GPS metadata stripped). After visual inspection across all 100 images and dHash burst clustering, **40** distinct high-quality photos were selected and **60** near-duplicates / weaker frames were rejected.

You can override any choice in [src/content/photo-overrides.ts](src/content/photo-overrides.ts) (`pinnedIds`, `excludedIds`, `heroOverrideId`, `focalOverrides`, `captionOverrides`).

---

## Featured Assignments

| Role | Photo ID | Why Picked |
| :--- | :--- | :--- |
| **Hero Portrait** | `img20261106100729-4122aa` | Sharpest eye focus, luminous natural daylight, serene smile, and clean framing without hair crossing her face (`#53`). |
| **Cover — Our Story** | `img20261014141704-9094fb` | Tender elevator cheek kiss; warm, intimate emotional anchor (`#20`). |
| **Cover — Gallery** | `img20261106095009-6006bf` | Clean landscape couple close-up under soft park light (`#42`). |
| **Cover — Reasons** | `img20261014111530-f07ffd` | Warm amber cafe pendant lighting that blends seamlessly with the gold/plum aesthetic (`#06`). |
| **Cover — Letters** | `img20261106100841-b8143e` | Unguarded, radiant laugh hugging her knees in the park (`#71`). |
| **Cover — Birthday Cake** | `img20261014111549-e5856f` | Warm direct eye contact resting chin on hands (`#09`). |
| **Cover — Future & Coupons** | `img20261122182524-b64bb6` | Glowing blue neon evening selfie matching her favorite color (`#89`). |

---

## Kept Photos (40 Total)

- **Her (22)**: `img20261014111511-94b6e6`, `img20261014111521-481740`, `img20261014111530-f07ffd`, `img20261014111549-e5856f`, `img20261014111643-dd535b`, `img20261014111658-55cdfe`, `img20261106093944-59038b`, `img20261106094434-40db57`, `img20261106094549-d777c5`, `img20261106094741-3f948d`, `img20261106094810-8315ad`, `img20261106094901-2ba69d`, `img20261106095104-76f69f`, `img20261106095902-b60a4c`, `img20261106100729-4122aa`, `img20261106100836-38d6c4`, `img20261106100840-d3bd93`, `img20261106100841-b8143e`, `img20261106100912-a17553`, `img20261106100915-410b2f`, `img20261106100925-630586`, `img20261122190044-38865a`.
- **Couple (15)**: `img20261014111238-8bfeba`, `img20261014111317-b23f6f`, `img20261014111801-24ff16`, `img20261014141656-916673`, `img20261014141704-9094fb`, `img20261029084722-009d90`, `img20261106094149-97b062`, `img20261106094203-a7f8a7`, `img20261106095009-6006bf`, `img20261106095021-ffd9a2`, `img20261106095958-d2d6eb`, `img20261122182505-88cf8d`, `img20261122182524-b64bb6`, `img20261122182559-fbf1d6`, `img20261122190139-5de2b2`.
- **Scenic (2)**: `img20261106095154-2730d0`, `img20261106095157-10b8eb`.
- **Detail (1)**: `img20261106101223-f4e61b`.

*(Timeline uses 10 milestone picks across all 4 shooting dates; Memory Match uses 16 clear-face, square-croppable portraits and couple shots.)*

---

## Rejected Photos & Reasons (60 Total)

### Near-Duplicates & Burst Repeats (Kept Best Frame)
- `img20261014111530-01-85f3c1` (`#05`): Duplicate burst of `#06` (`img20261014111530-f07ffd` had warmer/cleaner highlight balance).
- `img20261014111535-976853`, `img20261014111536-a951d9` (`#07`, `#08`): Wider burst repeats of `#06`/`#03` with heavier shadow.
- `img20261014111644-859854`, `img20261014111645-01-be40cc`, `img20261014111645-0c0055` (`#11`, `#12`, `#13`): Cafe wide-shot burst with passersby walking directly behind her; `#10` kept as cleanest background.
- `img20261014111650-a03f20`, `img20261014111651-73688d` (`#14`, `#15`): Side-angle burst repeats with background movement; `#16` kept instead.
- `img20261014111659-6f881b` (`#17`): Duplicate burst (dHash distance 3) of `#16`.
- `img20261106093945-a51bcd` (`#23`): Mid-blink / weaker expression compared to `#22` (dHash distance 3).
- `img20261106094435-dd4737` (`#27`): Duplicate burst of `#26`.
- `img20261106094550-77e449` (`#31`): Exact dHash duplicate (distance 0) of `#30`.
- `img20261106094611-9678ea`, `img20261106094613-8a5692` (`#32`, `#33`): Wider repeat of tree pose `#30` with harsher glare and background bin.
- `img20261106094739-09762f`, `img20261106094743-715e52`, `img20261106094744-0e69ac` (`#34`, `#36`, `#37`): 4-shot crimson-bush burst; `#35` kept for clearest smile toward camera.
- `img20261106094811-299084` (`#39`): Duplicate burst of `#38`.
- `img20261106094902-4ceedf` (`#41`): Duplicate burst of `#40`.
- `img20261106095207-65f1b5` (`#48`): Duplicate wide lawn frame of `#46`.
- `img20261106095903-2cf8e0` (`#50`): Duplicate burst (dHash distance 2) of `#49`.
- `img20261106100730-979720` (`#54`): Very close repeat of Hero `#53` with hair crossing slightly over her cheek/lip.
- `img20261106100909-df6983`, `img20261106100910-39bd76`, `img20261106100911-01-ec5172`, `img20261106100911-3b11c9`, `img20261106100917-e0a19e`, `img20261106100918-642cc1`, `img20261106100919-47cd99`, `img20261106100921-8240d4`, `img20261106100922-2990bc`, `img20261106100923-5da488`, `img20261106100924-1c1cb0` (`#72–#75`, `#78–#84`): 14-shot bench burst (dHash distances 0–6); kept `#76`, `#77`, `#85` for the three distinct moods.
- `img20261122182511-b744f1` (`#88`): Near-duplicate of `#87` with slightly stronger bottom-right lens flare.

### Framing, Edge Clutter, or Transitional Poses
- `img20261014111333-8149a8` (`#02`): Partial face clipped on the far right edge.
- `img20261106094445-6e520e`, `img20261106094447-9d73df` (`#28`, `#29`): Transitional frames looking down adjusting outfit.
- `img20261106095103-6f2b69` (`#44`): Back turned away from camera; `#45` captured the better candid smile one second later.
- `img20261106095928-63ca10` (`#51`): Accidental chin/torso crop while reaching for phone.
- `img20261106100743-317eb9`, `img20261106100752-6f1d5c` (`#55`, `#56`): Mid-expression / slight off-balance framing superseded by `#69–#71`.
- `img20261106100801-82e36e`, `img20261106100802-938888`, `img20261106100804-01-66d5a5`, `img20261106100804-1da6d7`, `img20261106100812-ed89c1`, `img20261106100813-53ce90`, `img20261106100819-85bc48`, `img20261106100820-cd9887`, `img20261106100821-132fc2`, `img20261106100822-191f20`, `img20261106100827-e73030`, `img20261106100828-9002f8` (`#57–#68`): Half-cropped face/profile intruding along the right frame edge; `#69`, `#70`, `#71` captured the exact same moment cleanly centered.
- `img20261122190042-97a350`, `img20261122190043-bdea1f`, `img20261122190048-0233b9`, `img20261122190049-2543f8`, `img20261122190051-64978f`, `img20261122190055-487045`, `img20261122190056-a5af70` (`#91`, `#92`, `#94–#98`): Night street burst with heavy passing pedestrian traffic directly beside/behind her; `#93` kept as clearest frame.
