# Pip & Pals


[Read and play in your browser](https://woodyhymns.github.io/pip-story/) · [Listen to One Little Light](https://woodyhymns.github.io/pip-story/One-Little-Light.mp3)

Thirty-five original English picture books for young children and their grown-ups. Pick a cover on the bookshelf to start listening. Three short read-alouds and thirty-two longer stories share a cut-paper look, with protagonists ranging from a girl flying a kite to a robot making a delivery.

| Story | Try it together | Sound practice |
| --- | --- | --- |
| [Mia’s Kite](https://woodyhymns.github.io/pip-story/#kite) | Can you see the wind without seeing the air? | red, hill, flag |
| [The Walking Shell](https://woodyhymns.github.io/pip-story/#shell) | Help Nori figure out why a shell keeps moving. | shell, crab, rock |
| [Dot’s Last Delivery](https://woodyhymns.github.io/pip-story/#dot) | Follow three pictures across a city at dusk. | bell, train, red |
| [Pip’s Picnic](https://woodyhymns.github.io/pip-story/#picnic) | Count the berries. Pack a real basket and say “In it goes!” | red, in, stop |
| [Room for Two](https://woodyhymns.github.io/pip-story/#rain) | Make a roof with your hands. Can two little fingers fit? | sun, bee, rain |
| [One Little Light](https://woodyhymns.github.io/pip-story/#night) | Find the fireflies. Blink a secret goodnight message. | moon, star, bug |
| [The Hat Boat](https://woodyhymns.github.io/pip-story/#hat) | How could a lost hat save a stranded mouse? | hat, pond, boat |
| [The Missing Beat](https://woodyhymns.github.io/pip-story/#beat) | Help a shy frog join the forest concert. | drum, tap, frog |
| [A Pocket of Spring](https://woodyhymns.github.io/pip-story/#seed) | Follow a seed across the seasons. | seed, sun, leaf |
| [The Missing Star](https://woodyhymns.github.io/pip-story/#case) | Weigh the evidence and predict what ice will do in the sun. | sun, star, wet |

## Detective Fox and the Midnight Picnic

A golden light has vanished. Follow the numbered covers in order or pick any case. In a picture, tap a golden ring to hear a clue. Open the magnifying glass to revisit discoveries and jump to missing clues. Clues are optional and saved only in this browser.

| Case | Look and listen | Sounds |
|---|---|---|
| [1 · The Empty Hook](https://woodyhymns.github.io/pip-story/#foxcart) | Why does the same tiny gap keep coming back? | star, bell, cart |
| [2 · Two Stars, One Boat](https://woodyhymns.github.io/pip-story/#foxriver) | Watch what happens when the fish jumps. | boat, star, flag |
| [3 · The Humming Box](https://woodyhymns.github.io/pip-story/#foxrail) | Can a feather help us listen? | train, drum, bell |
| [4 · Knocks in the Fog](https://woodyhymns.github.io/pip-story/#foxhill) | Try making an echo with a friend. | tap, rock, hill |
| [5 · The Window That Winked](https://woodyhymns.github.io/pip-story/#foxlight) | Send a secret signal with your hands. | bell, star, lamp |

## Reading together

- **My Bookshelf** opens first when you launch the app or refresh a reading session started from the shelf. Explicit story links still open the requested book or page. Pick All books, Short stories or Longer stories. A red ribbon marks the page you left off on. A green check means every page has been heard. Tap a cover to read or resume. The book title opens the page picker. Tap Bookshelf to return. Use the play button, the page arrows, or a swipe. The speaker replays just one page.
- **Chinese subtitles** are optional. Tap the Chinese button next to reading speed to show or hide a translation below each English line. The setting is saved in this browser. Narration, questions and games stay in English.
- **Auto-turn** is on for continuous listening. Turn it off to pause for conversation after each page. Tap the question under the sentence to hear it. Settings include speed, questions, picture clues and motion.
- **Read with Olive** is on by default in the longer stories. The owl pauses at a few moments for a prediction, a choice or a speaking turn. If a choice misses the clue, Olive explains where to look next. Tap to hear a model answer or practice one phrase at a time. Read on when ready. The activities use prewritten feedback and never record or evaluate speech. Use the owl button or the settings switch to choose guided or continuous reading.
- **Words** has picture cards and a sound activity. Tap a letter group to hear its sound, slide from left to right or use Blend. Each vowel team stays on one tile.
- [**Games**](https://woodyhymns.github.io/pip-story/games.html) has eight challenges per short story and nine per longer one. The additional challenge asks children to put three pictures in story order. Listen for objects, match pictures to words, blend sounds, then remember an event. The question waits for every picture to appear. If a picture fails, Try again restores the same question without changing the score. A tap works wherever a drag is offered. Try as often as you like.
- **Stars** shows listening progress, completed games and words to revisit. Each challenge earns a single star. This is a play record, not a reading assessment. A correct first attempt on the same challenge clears the corresponding practice word.

## Privacy and offline use

No account, microphone, analytics, ads or external speech calls are needed to read. The static site runs on GitHub Pages. Reading progress and settings use local browser storage. A shared device has a shared reading history. Clearing site data removes it.

After a complete first load, the web edition can reopen offline in browsers that support service workers and retain the cache. Open Reading settings to check whether the books are ready offline. You can add the app to your home screen using your browser. An independent standalone HTML edition is generated by the build. Local files and the website can have separate progress.

## Five experimental ways to choose a story

[Try the separate prototype switcher](https://woodyhymns.github.io/pip-story/studio/). Rub through paint, identify a story by ear, catch a fish, trace a constellation or turn a dispenser. Each opens the real reader. The everyday bookshelf stays separate. The switcher also lists the ten design patterns deliberately set aside for this exercise.

## Making the books

The original stories use repeated sounds, visual clues before a page turn and a small kindness that changes the ending. Design references include the Caldecott books [Kitten’s First Full Moon](https://www.ala.org/winner/kittens-first-full-moon-0), [A Sick Day for Amos McGee](https://www.ala.org/winner/sick-day-amos-mcgee) and [This Is Not My Hat](https://www.ala.org/winner/not-my-hat). All story text and pictures were created for Pip & Pals.

The paper collages are drawn with Canvas. The covers use Lilita One, Chewy and Bree Serif from Fontsource under the SIL Open Font License. The recorded clips are bundled with the books. Detective Fox uses a local neural narrator, with a separate reading voice for words and prompts. We use recorded or estimated word boundaries for highlighting. All classroom activities work without voice input.

## Development

Use Node 22 and `npm ci`. All reading materials are checked in.

- `npm run build` checks text, audio references, highlighting and illustrations. It writes `dist/` for GitHub Pages and a self-contained `index.html` for offline use.
- `npm run serve` serves the offline file at [localhost](http://127.0.0.1:8781/).
- `npm test` runs browser tests for narration, progress, game rounds, gestures and layout. Set `BROWSER_BIN` to a Chrome executable or run `npx playwright-core install chromium`.
- `npm run test:web` runs the hosted build in a local test server, then checks it offline. Run `node scripts/web-test.mjs https://woodyhymns.github.io/pip-story/` to verify the published build.
- `npm run test:pictures` checks the tablet game with missing and delayed images. Set `ENGINE=webkit` to repeat this test in Playwright WebKit.
- `npm run test:library` checks the 35-book catalogue and teacher prompts. `npm run test:cases` plays all five episodes. `node scripts/test-casebook.mjs` checks clues and chapter navigation.
- `npm run test:studio` verifies the five prototype interactions in desktop and phone layouts.
- `npm run check:audio` uses FFmpeg to check voice levels and word timings, then assembles the bedtime audio preview with page turns.
- `npm run art` redraws the paper scenes and icons. `npm run audio` requires a network connection and FFmpeg to synthesize missing or changed clips. Neither is needed for a normal build.

The first ten books are in `src/books.mjs`. New books are compiled from `src/tales/` by `src/tales.mjs`. Picture positions use a 1200 × 520 coordinate system. Extended story layouts and touch targets share data in `src/scene-data.mjs`. The optional Chinese captions in `src/subtitles.mjs` are matched to the exact English line. The mobile illustrations use the same coordinates with a separate framing pass. The Pages workflow builds and tests the web edition on each push to main.
