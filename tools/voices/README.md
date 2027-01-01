# Voices for the children's games

Mike's casting (Dec 30 2026):

- **Ark Away:** Trixi keeps her own recordings, and this tool never touches them. Noah is the Thomas voice from Follow the Steps, a little slower, as if reading to a small child (Mike picked it from three). Each sentence has a mood (`MOOD` and `SAY`), taken from the italic notes in the [recording script](https://claude.ai/artifact/KbYTky3sdXWZJHG25MchpE): shouted, excited, warm, asking, calm and so on. The mood sets speed, pitch, loudness and how far the voice rises and falls.
- **Follow the Steps:** Grace tells the stories. The men are computer voices.
- **God**, in every game: strong and deep, but gentle. Any line where God himself speaks goes to this voice, even inside a storyteller's line.

`build.py` holds the voices (`CAST`) and who says each line. In Ark Away it covers sections L, M, N, O, S and T, and the four verses where God speaks (P2, Q11, R2, R10). In the lessons after Moses it covers only the lines with God's words, except Jesus Ministers, where it covers every line. The `jesus` voice there is matched to his lines in Jesus Comes; use it in the next lessons too.

It needs `kokoro-onnx`, `soundfile`, `pyloudnorm`, `praat-parselmouth`, ffmpeg, and `kokoro-v1.0.onnx` and `voices-v1.0.bin` in `/root/tts` (from the kokoro-onnx releases on GitHub). Afterwards run `tools/stickers/build.py`, then the older-phone build (`tools/old-devices`).
