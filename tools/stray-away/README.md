# Stray Away tools

- `gen.js` (with `logic.js`): makes `boards.js`. Keeps only boards with one answer that reasoning alone can reach. `logic.js` is the same code as in the game's `index.html`.
- `cats.py OUTDIR res=360`: sculpts and renders the ten cats, `a` awake and `h` happy (needs `bpy` and `scikit-image` from pip). The game uses them at 320 pixels as webp.
- `max.py OUTDIR res=640`: Max the Dog, in the same style (it borrows from `cats.py`). Saved in the game as `cats/ma` and `cats/mh`, webp at 320 pixels and png at 200.
- `art.py GAMEFOLDER`: the quilted logo, quilt backdrops and icons. Needs `cats/big.png` (`cats.py` with `only=0 st=a res=560`, renamed).
- `yard.py OUTDIR` and `walk.py OUTDIR`: the yard on the front page (dusk, night, morning) and the eight steps of the strolling cat.

Do not remake `boards.js` for the live game: finished levels are saved by number.

The `.png` files beside each `.webp` in `cats/` and `img/` are for older devices, which cannot show webp. Remake both together.
- `family.py OUTDIR who=mittens|kittens|persians|pups res=640`: Mittens, the ten kittens and Max's ten puppies (puppies one at a time, `only=0` to `9`). Borrows from `cats.py` and `max.py`. These replaced the cats from `cats.py` in 0.5.
- `play.py OUTDIR who=max|mittens res=360`: Max and Mittens from the side, 8 steps running and 8 playing, for the front page. `who=max do=yarn res=180` makes the ball of yarn.
- `pack.py FAMILYDIR PLAYDIR GAMEFOLDER`: sizes all of the above and puts them in the game (webp, and png for older devices).
- The strolling cat from `walk.py` is no longer used. The romp itself is `romp()` in the game's `index.html`.
