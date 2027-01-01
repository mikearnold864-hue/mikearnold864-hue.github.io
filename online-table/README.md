# TrixOn online table

Lets two people play a TrixOn game on their own devices. Runs on Cloudflare Workers with one Durable Object per game.
The room is the referee: it checks every move and holds the real board. No accounts and no typed chat.

- `src/index.js`: the room, shared by every game
- `src/flip.js` and `src/backgammon.js`: the rules, copied from the games. Never edit them. Run `npm run rules` after changing the rules in a game.

- `client.js`: the online part of each game. Edit it here, then run `npm run rules` to copy it into every game.
- `check.mjs`: plays whole games and tries to cheat. Run `npm run dev`, then `node check.mjs`.

Each game has `ONLINE_TABLE`, the address of this service. While it is empty, playing on two devices stays hidden.

A push to `main` that changes this folder puts the new version online by itself once Cloudflare is connected.
A room is erased 7 days after its last move, or 1 day after it was opened if nobody joins.

## Pickle Away groups

The same service also holds the Pickle Away groups, one Durable Object per group (`src/club.js`). These do have members and typed chat, and hold names and cell numbers, so nothing from them is ever logged. `src/club-rules.js` is a copy of `pickle-away-test/rules.js`; never edit it here. `check-club.mjs` tests it. A group is erased when its leader deletes it, or after a year with no use.

## Feedback pictures

`src/shots.js` keeps the pictures people attach to feedback, and the feedback email carries a link to `/feedback-picture/` on the site, which shows it. Senders never see the link. Nobody signs in to send one, so it takes only small JPEGs, 6 an hour from one person, 60 a day and 300 in all. Each is erased after 90 days. If a picture is refused, the words still go. Any TrixOn app on trixongames.com may use it. `check-shots.mjs` tests it.

© 2026 TrixOn Games. All rights reserved.
