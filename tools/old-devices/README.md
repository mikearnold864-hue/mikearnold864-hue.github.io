# Older phones and tablets

Each game folder has an `old.html`, made from `index.html`. A one-line check at the top of `index.html` sends older browsers (before Safari 15.4 or Chrome 98) to it. Newer devices never see it.

After changing any game, rebuild before pushing:

    cd tools/old-devices && npm i && node build.cjs            # every game
    node build.cjs fizz-away-test                              # just one

Never edit `old.html` or `*.old.js` by hand. `/old/old.js` fills in what older browsers are missing. `/old/faces` holds PNG copies of the character pictures.
