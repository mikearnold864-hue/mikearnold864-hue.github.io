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

© 2026 TrixOn Games. All rights reserved.
