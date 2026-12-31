# Ark Away in Spanish

`words.py` holds every Spanish word; `build.py` makes the Spanish page from the live English game (`ark-away-test/index.html`), so it follows any change there. A changed English line stops the build until its Spanish is updated.

    python3 tools/spanish/build.py voices [ids]   records lines (set up as in tools/voices/README.md)
    python3 tools/spanish/build.py page OUT.html  writes one self-contained page

- Verses: Reina-Valera 1909 (public domain), in modern spelling, some shortened, with "el SEÑOR" for Jehová/JAH, because Mike chose "Lord" for Ark Away.
- Voices are Kokoro computer voices: a Spanish storyteller (Dora), Noah and God.
- Not on the website. A fluent Spanish speaker checks it first, and Mike decides when it goes live.
