# Realm Tally

Take one photo of the table and see everyone's Fantasy Realms score. Realm Tally sorts the cards into hands, finds high-scoring combinations, and shows which bonuses, penalties and blanked cards made the difference.

[Open Realm Tally](https://ysamlan.github.io/realm-tally/) · Free to use in your browser. Your photos stay on your device.

![A photo of 14 Fantasy Realms cards on a countertop. Gold markers identify Player 1’s hand worth 136 points, and teal markers identify Player 2’s hand worth 221 points.](screenshots/real-table.png)

*Realm Tally recognized all 14 cards in this photo and scored both hands without manual edits.*

## Photograph a table

1. Give each player a row or a separate group of cards. Leave a gap between hands and keep the discard pile out of frame. Include the extra card taken with Necromancer.
2. Fill the frame with the cards. Players can face different sides of the table. Hold the phone parallel to the cards and check for glare across titles and printed strengths.
3. Choose **Take photo** or **Upload photo**. You can also drop or paste an image on the home screen. If your browser can't open an HEIC photo, export it as JPEG or PNG on your device.
4. Review the numbered groups. Tap a marker or card name to move a card, create another player or leave a card unassigned. **Split hands** is available if the scanner finds a single hand with at least two titles.
5. Check each player's card count. Use **Edit cards** for missing or incorrect names. If a wide photo misses several titles, try a closer photo of each hand.
6. Tap a player to rename them. Expand **Score breakdown** to check bonuses, penalties, blanked cards and special abilities. You can change the automatic choices.

![Home screen with camera, file upload, manual entry and two practice examples](screenshots/home.jpg)

**Privacy and history.** Photos are processed in memory on the device. The first scan downloads about 21 MB of models and runtime files from the same host. The app stores hand history in that browser's local storage, including names, card IDs, choices and scores. Closing the editor keeps your edits. A real multiplayer scan saves as one history entry. Choose **Save hand** to keep an unedited single scan or **Save table** to keep the practice table. History is separate on each site and device.

## How recognition works

- [reader.js](docs/reader.js) runs PaddleOCR detection and English text recognition with ONNX Runtime Web in a worker. It checks quarter turns as needed, straightens individual text lines and matches the readings against the deck using normalized edit distance. When a few small titles face the same direction, the reader takes a closer look at that part of the original image to recover nearby cards.
- A second pass looks for short numeric regions beside the title on the original layout or above and to its left on Deluxe. Nearby cards with matching titles and strengths help locate narrow digits the detector missed. A matching strength can break a close tie or rescue a partial title. A conflicting number flags a clear title for review. A number alone cannot identify a card because several cards share the same strength. Scoring always uses the selected card's deck value.
- [groups.js](docs/groups.js) compares possible ways to split the title positions. It favors straight rows, short gaps within groups, consistent orientation and plausible hand sizes. It considers an eighth card with Necromancer. The grouping algorithm never uses a player's score. Up to eight same-facing detections default to one hand to avoid splitting a single hand arranged in two rows.
- [scores.js](docs/scores.js) evaluates legal choices for the selected cards, including optional effects. Each player's score is computed independently. The UI marks partial hands and asks you to review extra cards.

**Limits.** English base game and Deluxe layouts, Jester and Deluxe Phoenix are supported. The Cursed Hoard, older promo Phoenix and translated decks are outside the supported set. The scanner assumes a single deck and deduplicates titles. It can miss small, obscured or badly lit text. Discards can look like another hand. Check the suggested groups and any question marks before declaring a winner.

## Run locally

Serve the static files over HTTP from the repository root.

```sh
python3 -m http.server 8080 --directory docs
```

Open [localhost:8080](http://localhost:8080/). Workers and model downloads need an HTTP origin. No bundler, npm install or external CDN is required to use the app.

The complete static app lives in `docs/`. See [the release handoff](HANDOFF.md) for GitHub Pages and Actions setup.

## Tests

Run the scoring and spatial checks with Node.js.

```sh
node check.cjs
node check-groups.cjs
```

To run the full automated suite locally, use Node.js 24 and install the locked test dependencies.

```sh
npm ci --ignore-scripts
npm test
```

The suite also checks title and strength matching and scans two synthetic layouts, verifying both hands’ card IDs and scores (260 and 380). To compare recognition and scores across all four orientations, use a private, upright photo of one hand outside the checkout.

```sh
node check-rotation.cjs /path/to/hand.jpg
```

## Credits and licensing

Original Realm Tally software is released under [Apache 2.0](LICENSE). See [NOTICE](NOTICE) and [third-party licenses](THIRD_PARTY.md) for the scoring engine, models, runtime and fonts. The photo and the card artwork it shows are outside the software license. [Fantasy Realms](https://wizkids.com/fantasy-realms/) was designed by Bruce Glassco and published by WizKids. Fantasy Realms and its trademarks belong to their respective owners. This companion is independent of the designer and publisher.
