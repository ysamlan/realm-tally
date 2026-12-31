# Realm Tally

[Open Realm Tally](https://realm-tally-fr7.cubicanvil128.chatgpt.site/) and choose **Sample table** to try the scanner without a deck. The example runs two hands through the same OCR and scoring code as a photo. The results should be **260** and **380**.

Realm Tally is an unofficial photo scorer for [Fantasy Realms](https://wizkids.com/fantasy-realms/) by Bruce Glassco, published by WizKids. It works in a browser, with no account, API key or scoring server.

![A sample table with two numbered rows of cards and separate scores of 260 and 380](screenshots/table.jpg)

## Photograph a table

1. Give each player a row or a separate group of cards. Leave a gap between hands and keep the discard pile out of frame. Include the extra card taken with Necromancer.
2. Keep titles and printed strength numbers visible. Players can face different sides of the table. Hold the phone parallel to the cards and avoid reflections.
3. Choose **Take photo** or **Upload photo**. You can also drop or paste an image on the home screen.
4. Review the numbered groups. Tap a marker or card name to move a card, create another player or leave a card unassigned. **Split hands** is available if the scanner finds a single hand with at least two titles.
5. Use **Edit cards** for missing or incorrect names. Tap a player to rename them. Expand **Score breakdown** to check bonuses, penalties, blanked cards and special abilities. You can change the automatic choices.

![Home screen with camera, file upload, manual entry and two practice examples](screenshots/home.jpg)

**Privacy and history.** Photos are processed in memory on the device. The first scan downloads about 21 MB of models and runtime files from the same host. The app stores hand history in that browser's local storage, including names, card IDs, choices and scores. Closing the editor keeps your edits. A real multiplayer scan saves as one history entry. Choose **Save hand** to keep an unedited single scan or **Save table** to keep the practice table. History is separate on each site and device.

## How recognition works

- [reader.js](docs/reader.js) runs PaddleOCR detection and English text recognition with ONNX Runtime Web in a worker. It checks quarter turns as needed, straightens individual text lines and matches the readings against the deck using normalized edit distance.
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

For [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), open **Settings → Pages → Deploy from a branch**. Select **main** and **/docs**, then **Save**. The directory contains the complete site and a .nojekyll file. It also works as a static output directory on other hosts. The screenshots and tests stay outside the published folder.

## Tests

Run the scoring and spatial checks with Node.js.

```sh
node check.cjs
node check-groups.cjs
```

For number matching, end-to-end sample OCR and rotation checks, install two test-only dependencies. Use an upright photo of one hand for the last command.

```sh
npm install --no-save --package-lock=false onnxruntime-web@1.20.1 @napi-rs/canvas@1.2.1
node check-strength.cjs
node check-table.cjs
node check-rotation.cjs /path/to/hand.jpg
```

The rotation check compares recognized cards and scores across all four orientations. The sample check also verifies the expected card IDs and scores. The repository includes no personal photos or scans of the game's artwork.

## Credits and licensing

Original Realm Tally software is released under [Apache 2.0](LICENSE). See [NOTICE](NOTICE) and [third-party licenses](THIRD_PARTY.md) for the scoring engine, models, runtime and fonts. The screenshots show the app's own sample illustrations. Fantasy Realms and its trademarks belong to their respective owners. This companion is independent of the designer and publisher.
