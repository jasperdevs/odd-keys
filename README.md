<p align="center">
  <img src="public/assets/social.png" alt="OddKeys, learn piano from the first key" width="100%" />
</p>

<p align="center">
  <strong>OddKeys is free, open source, and modern.</strong>
  <br />
  A piano course in your browser. A teacher tells you what to play, listens, and says what went wrong.
  <br />
  171 lessons and 62 songs, from the first key to the beginning of the Moonlight Sonata.
</p>

<p align="center">
  <a href="https://jasperdevs.github.io/odd-keys/play/"><img src="assets/readme/open.png" alt="Open OddKeys" height="48" /></a>
  &nbsp;
  <a href="https://jasperdevs.github.io/odd-keys/"><img src="assets/readme/website.png" alt="Website" height="48" /></a>
</p>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="public/assets/pictures/zones.webp" alt="" width="100%" />
      <strong>A rating that counts the rhythm too</strong><br />
      Accuracy looks at the right keys, the beat, and how long you hold each note.
    </td>
    <td width="50%" valign="top">
      <img src="public/assets/pictures/wait.webp" alt="" width="100%" />
      <strong>Real sheet music</strong><br />
      It waits for you. If you get stuck, the next key lights up.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="public/assets/pictures/course.webp" alt="" width="100%" />
      <strong>From the first key to Bach</strong><br />
      New things come several times, with less help each time, and again on later days. Most lessons end with a short check, and OddKeys asks you about it again on another day.
    </td>
    <td width="50%" valign="top">
      <img src="public/assets/pictures/songs.webp" alt="" width="100%" />
      <strong>62 songs, and your own</strong><br />
      Open a MIDI or MusicXML file and practice it one hand at a time. MusicXML also shows the sheet music.
    </td>
  </tr>
</table>

## It learns how you play

A small model in your browser learns from every key which notes, moves, and rhythms are hard for you. It chooses what comes next, how often, and how fast, and it writes short exercises from your own mistakes. **Made for you** is a new lesson each time, with a piece composed for what you can do. **Catch me up** brings back what you learned, after a break or whenever you like. **You** shows your time, your rating, and which notes you can read. Nothing leaves your computer. The code is in [`src/app/mind.ts`](src/app/mind.ts).

## When it gets hard

- **I'm lost** explains the same thing another way, shows it, and lets you try a smaller part first. It is on the screen and in the menu on the lowest key.
- **Faster** and **Slower** are there after every run, and the menu on the lowest key has every speed.
- **Hear yourself** plays back what you just played, and then how it is written.
- **Loop a part** repeats the bars you choose. It gets faster after two good runs, and slower after two weak ones.
- **Read new music**, **Train your ear**, and **Train your rhythm** never run out. Each one has levels that get harder or easier, depending on how you do.
- **The left hand** of most songs can be one low note, whole chords, broken chords, or as written.
- **Play along** gives you a few notes in a real song, from the first weeks on. Your part grows with your lessons.
- **The band** plays drums and a bass with any song, from its own chords.
- **Watch your hands** films 15 seconds and shows you what to look for. The video never leaves your device, and OddKeys doesn't judge it.
- **Look up a sign** shows every mark on the page and the lesson that explains it.

## A plan for each day

Each day you get a plan with 3 to 5 small parts, in the order of a piano lesson. You can earn up to 3 stars for each song. Your first try of a whole song is kept, so that you can hear how much you've improved. If you miss a day, you lose nothing.

## Connect your piano

| | |
|---|---|
| Bluetooth | Chrome or Edge. Turn the piano on and choose it in the browser's list. Don't pair it in your system's settings. |
| Cable | A browser with Web MIDI: Chrome, Edge, or Firefox. |
| Microphone | For a piano without MIDI. It hears single notes well and chords less exactly. It can't hear the pedal, or when you let go of a key. The sound stays in your browser. |
| No piano | The keys on the screen, or the letters A to L. |

**Not in the list?** Turn the piano off and on while the list is open.

## Control it with the piano

- When there is something to choose, the 88 keys split into parts. Any key in a part presses its button.
- The pedal presses the main button.
- The lowest key pauses an exercise.
- A mouse and a keyboard work too: Enter for the main button, digits for the others, Esc for a pause.

## Privacy

What you play stays in your browser. There is no account, no server, and no analytics. The teacher's voice comes from your browser, and some browsers make it on their own servers. [More about it](https://jasperdevs.github.io/odd-keys/privacy/)

## Build from source

You need [Node.js](https://nodejs.org) 24 or newer.

```bash
git clone https://github.com/jasperdevs/odd-keys.git
cd odd-keys
npm ci
npm run dev
```

| | |
|---|---|
| `npm test` | Every bar adds up, every reach fits a hand, Bluetooth packets, MIDI and MusicXML files, the band |
| `npm run build && npm run test:app` | Connecting, the pause key, MIDI files, no internet |
| `npm run test:course` | A robot plays all 171 lessons on a simulated piano, in about 6 minutes |
| `npm run pictures` | Takes the pictures above from the app |

The lessons are in [`src/content/course.ts`](src/content/course.ts), with sheet music in [`reading.ts`](src/content/reading.ts), both hands in [`hands.ts`](src/content/hands.ts), scales and other kinds of music in [`technique.ts`](src/content/technique.ts), and harder pieces in [`pieces.ts`](src/content/pieces.ts). The songs are in [`src/content/songs.ts`](src/content/songs.ts). All are plain text, so a new song is a few lines.

## Contributing

Pull requests are welcome. For a larger change, open an issue first. Donations help keep OddKeys free.

Questions? Ask in the [Discord](https://discord.gg/SbqR2C2wBC). It is one server for all apps. Bugs go to [GitHub issues](https://github.com/jasperdevs/odd-keys/issues/new/choose).

The piano you hear is the [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The electric piano is [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d) by Jeffrey Learman, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The church organ and the harp are from [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios, and the music box was recorded by [folkman](https://freesound.org/people/folkman/packs/4540/), both CC0. The band is [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums), played by Austin McMahon, and the double bass [Meatbass](https://github.com/sfzinstruments/karoryfer.meatbass) by Karoryfer Lecolds, both CC0. See [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) for everything else.

<p>
  <a href="https://github.com/jasperdevs/odd-keys/issues/new/choose"><img src="assets/readme/report.png" alt="Report a problem" height="48" /></a>
  &nbsp;
  <a href="https://ko-fi.com/T6T71X9ZAM"><img src="assets/readme/kofi.png" alt="Donate on Ko-fi" height="48" /></a>
  &nbsp;
  <a href="https://www.paypal.com/paypalme/9KGFX"><img src="assets/readme/paypal.png" alt="Donate with PayPal" height="48" /></a>
</p>

<p align="center">
  <sub>Part of <a href="https://jasperdevs.github.io/odd-suite/">OddSuite</a>. License: GPL-3.0.</sub>
</p>
