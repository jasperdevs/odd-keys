<p align="center">
  <img src="assets/readme/banner.webp" alt="OddKeys, a free piano course in your browser" width="100%" />
</p>

<p align="center">
  Learn piano from the first key, with a teacher that listens to what you play.
  <br />
  OddKeys is free, open source, and modern. No account, no ads.
</p>

<p align="center">
  <a href="https://jasperdevs.github.io/odd-keys/play/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/open-dark.png" /><img src="assets/readme/open.png" alt="Open OddKeys" height="48" /></picture></a>
  &nbsp;
  <a href="https://jasperdevs.github.io/odd-keys/"><img src="assets/readme/website.png" alt="Website" height="48" /></a>
</p>

<p align="center">
  <img src="assets/readme/film.webp" alt="The notes of a song fall onto the keys, and each right key turns green" width="100%" />
</p>

## Everything it does

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="assets/readme/features/course.webp" alt="" width="100%" />
      <strong>From the first key</strong>
      <br />
      171 lessons, up to the beginning of the Moonlight Sonata.
    </td>
    <td width="33%" valign="top">
      <img src="assets/readme/features/lesson.webp" alt="" width="100%" />
      <strong>It hears what you play</strong>
      <br />
      Press the key on your own piano. A right one turns green.
    </td>
    <td width="33%" valign="top">
      <img src="assets/readme/features/wait.webp" alt="" width="100%" />
      <strong>Real sheet music</strong>
      <br />
      It waits for you, and lights up the next key if you get stuck.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <img src="assets/readme/features/learn.webp" alt="" width="100%" />
      <strong>Songs bar by bar</strong>
      <br />
      One hand or both, as slowly as you like, until you can play it.
    </td>
    <td width="33%" valign="top">
      <img src="assets/readme/features/result.webp" alt="" width="100%" />
      <strong>It tells you what went wrong</strong>
      <br />
      Right keys, rhythm, and how long you hold each note.
    </td>
    <td width="33%" valign="top">
      <img src="assets/readme/features/trainers.webp" alt="" width="100%" />
      <strong>Train your ear</strong>
      <br />
      Exercises for ear, reading, and rhythm never run out.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <img src="assets/readme/features/songs.webp" alt="" width="100%" />
      <strong>62 songs, and your own</strong>
      <br />
      Open a MIDI or MusicXML file and practice that.
    </td>
    <td width="33%" valign="top">
      <img src="assets/readme/features/you.webp" alt="" width="100%" />
      <strong>See how far you are</strong>
      <br />
      Your level, your days, your rating, and the notes you can read.
    </td>
    <td width="33%" valign="top">
      <img src="assets/readme/features/connect.webp" alt="" width="100%" />
      <strong>Any piano</strong>
      <br />
      Bluetooth, a cable, or the microphone. Or the keys on the screen.
    </td>
  </tr>
</table>

[Every feature, and how to control it with the piano](docs/FEATURES.md).

## Connect your piano

| | |
|---|---|
| **Bluetooth** | In Chrome or Edge. Turn the piano on and choose it in the browser's list. Don't pair it in your system's settings. |
| **Cable** | In Chrome, Edge, or Firefox. |
| **Microphone** | For a piano without MIDI. It hears single notes well, and chords less exactly. |
| **No piano** | Use the keys on the screen, or the letters A to L. |

Not in the list? Turn the piano off and on while the list is open.

## It stays in your browser

There is no server and no analytics. What you play is saved in your browser, and you can export it. The teacher's voice comes from your browser, and some browsers make it on their own servers. [More about it](https://jasperdevs.github.io/odd-keys/privacy/)

## Build from source

You need [Node.js](https://nodejs.org) 24 or newer.

```bash
git clone https://github.com/jasperdevs/odd-keys.git
cd odd-keys
npm ci
npm run dev
```

`npm test` checks the music and the code. `npm run test:course` lets a robot play all 171 lessons. The lessons and songs are plain text in [`src/content`](src/content), so a new song is a few lines.

## Help

Ask a question or report a bug in the [Issues](https://github.com/jasperdevs/odd-keys/issues/new/choose).

## Contributing

Pull requests are welcome. For a larger change, please open an issue first. Donations help keep OddKeys free.

<p>
  <a href="https://github.com/jasperdevs/odd-keys/issues/new/choose"><img src="assets/readme/report.png" alt="Report a problem" height="48" /></a>
  &nbsp;
  <a href="https://ko-fi.com/T6T71X9ZAM"><img src="assets/readme/kofi.png" alt="Donate on Ko-fi" height="48" /></a>
  &nbsp;
  <a href="https://www.paypal.com/paypalme/9KGFX"><img src="assets/readme/paypal.png" alt="Donate with PayPal" height="48" /></a>
</p>

## License

[GNU General Public License, version 3](LICENSE). Part of [OddSuite](https://jasperdevs.github.io/odd-suite/).

<details>
<summary>Who recorded the sounds</summary>
<br />

The piano you hear is the [Headroom Piano](https://github.com/sfzinstruments/BengtNilsson.HeadroomPiano) by Bengt Nilsson, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The bright piano is the [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

The rooms are real places, all [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The music room and the concert hall are in [Detmold](https://doi.org/10.5281/zenodo.4116247), recorded by Sebastia Vicenc Amengual Gari, Banu Sahin, Dusty Eddy, and Malte Kob. The church is in [Cremona](https://doi.org/10.5281/zenodo.14901751), recorded by Riccardo Giampiccolo, Sofia Parrinelli, and Fabio Antonacci. The chapel is part of [Aachen Cathedral](https://doi.org/10.5281/zenodo.23312556), recorded by Martin Zerwas and Selin Kayku.

The electric piano is [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d) by Jeffrey Learman, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The church organ and the harp are from [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios, and the music box was recorded by [folkman](https://freesound.org/people/folkman/packs/4540/), both CC0. The band is [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums), played by Austin McMahon, and the double bass [Meatbass](https://github.com/sfzinstruments/karoryfer.meatbass) by Karoryfer Lecolds, both CC0. See [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) for everything else.

</details>
