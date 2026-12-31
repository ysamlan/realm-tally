# Realm Tally · GitHub Pages release handoff

[Realm Tally](https://github.com/ysamlan/realm-tally) is a static app. The repository is public and Pages uses GitHub Actions with the `github-pages` environment restricted to `main`. **Merging to main publishes the site** after successful checks. Keep the [original deployment](https://realm-tally-fr7.cubicanvil128.chatgpt.site/) available until the Pages site is verified. Preserve the photo-first flow, manual editing, instant scoring and on-device processing.

**Readiness** — The static app and test scripts are in place. The release risks are mobile OCR startup, card recognition on unfamiliar tables and provenance of the distributed assets. Prioritize these over new features.

- Start in docs/reader.js for English PaddleOCR and ONNX Runtime Web, docs/groups.js for hand separation, docs/deck.js and docs/hand.js for card interactions, docs/scores.js for choices and docs/app.js for the UI.
- Keep the scope explicit. English base and Deluxe layouts, Jester and Deluxe Phoenix are supported. Translations, The Cursed Hoard and older promo Phoenix are outside scope. The scanner deduplicates titles and assumes one deck.
- Check THIRD_PARTY.md against the adapted MIT scoring engine, PaddleOCR model export and dictionary, ONNX Runtime Web 1.20.1 and its third-party notices, and OFL fonts. Confirm notices and redistribution rights for each binary. Review game-related text, generated background and sample-only screenshots separately from the software license.

## Prepare a release branch

Inspect local changes and the remote before editing. Branch from the latest `main` and keep other work intact. Review changed assets and image metadata before pushing. Keep private photos outside the checkout and out of public issues, PRs and Actions artifacts. Report sensitive findings privately.

Keep the software under Apache 2.0. Check LICENSE, NOTICE, deployed notices and any upstream licenses against the files actually shipped. Keep the unofficial attribution and avoid publisher logos and copied game art. Keep the README opening focused on why a player would want the app. Put test procedures below usage or in developer docs.

## Test before publishing

Run from the repository root with Node.js 24 and Python 3.

```sh
npm ci --ignore-scripts
npm test
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local app](http://127.0.0.1:8080/). Also test the project prefix. In a disposable directory, copy docs to a folder called realm-tally, serve its parent and open [the prefixed app](http://127.0.0.1:8080/realm-tally/). Keep relative URLs, including worker imports. Only docs/ is the web root. No bundler, API server, analytics or hosting secrets are needed.

For the optional local rotation check, use a private, upright photo of a single hand.

```sh
node check-rotation.cjs /path/to/hand.jpg
```

- The two-hand sample must yield 260 and 380 with the expected card IDs. Keep these assertions in the tests. The README should lead with the benefit to players.
- Confirm cold-cache mounting under /realm-tally/ loads the worker, det.onnx, rec.onnx, dict.txt, runtime JS, MJS and WASM. Check application/wasm and JavaScript MIME types. Measure time to first scan and memory pressure on a phone. The first scan downloads about 21 MB before caching. Manual entry should still work when OCR cannot load.
- Check fresh English base and Deluxe photos in all quarter turns, mixed directions, rows and separated clumps. Verify a single hand spanning two rows stays together. Move a misplaced card and split a merged group. Test a Necromancer eighth card, conflicting title/strength, a repeated strength, missing digits, penalties, blanking and user choices. A printed number should support a title match or flag a conflict. Never identify by number alone.
- Add and remove cards, clear the search field, close with X and reopen history. Confirm the updated hand and score survived. Check that edits to one player leave the others unchanged.

In Safari on an iPhone and Chrome on Android, test the camera, photo picker, rotation, cancellation, a broken image, manual entry, the keyboard covering the bottom of the screen, history and reload. Confirm no network request contains image data, player names or scores. Check that the app works when local storage is unavailable or explains the limitation. History stays with the browser origin. It will not migrate from the existing host. Both Pages projects would share the ysamlan.github.io origin, so retain distinct storage keys and keep sensitive data out of storage.

## Publish and verify

1. Review the diff, run `git diff --cached --check` and lint [the workflow](.github/workflows/pages.yml) with `actionlint`. Open a PR against `main`. Check that the test job passes and that artifact upload and deployment are skipped.
2. After review and release approval, merge the PR. The [Pages workflow](https://github.com/ysamlan/realm-tally/actions/workflows/pages.yml) runs the tests again and uploads only `docs/`. Only the deployment job has Pages write and OIDC permissions. To republish manually, select **Run workflow** on `main`.
3. Open the deployment job’s URL (expected [project site](https://ysamlan.github.io/realm-tally/)). Verify HTTPS, refresh, a cold scan, the sample, correction and reload in a signed-out browser. Check the network panel for missing assets and unexpected content types.
4. After verification, update the README launch link and repository homepage. History remains on the original origin. Record the PR, commit, Actions run, site URL, devices tested and outstanding risks.
5. Rerun a failed job for a transient error. For a regression, revert the offending change in a reviewed PR and verify the resulting deployment.
