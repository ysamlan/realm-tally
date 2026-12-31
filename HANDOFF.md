# Realm Tally · GitHub Pages release handoff

Prepare [ysamlan/realm-tally](https://github.com/ysamlan/realm-tally) for a public release via GitHub Actions. Work in this repo only. Use the [current app](https://realm-tally-fr7.cubicanvil128.chatgpt.site/) for comparison. Preserve its photo-first flow, manual editing, instant scoring and on-device processing. The workflow below is a proposal. This document alone does not authorize making the repository or site public.

**Readiness** — The static app and test scripts are in place. The release risks are mobile OCR startup, card recognition on unfamiliar tables and provenance of the distributed assets. Prioritize these over new features.

- Start in docs/reader.js for English PaddleOCR and ONNX Runtime Web, docs/groups.js for hand separation, docs/deck.js and docs/hand.js for card interactions, docs/scores.js for choices and docs/app.js for the UI.
- Keep the scope explicit. English base and Deluxe layouts, Jester and Deluxe Phoenix are supported. Translations, The Cursed Hoard and older promo Phoenix are outside scope. The scanner deduplicates titles and assumes one deck.
- Check THIRD_PARTY.md against the adapted MIT scoring engine, PaddleOCR model export and dictionary, ONNX Runtime Web 1.20.1 and its third-party notices, and OFL fonts. Confirm notices and redistribution rights for each binary. Review game-related text, generated background and sample-only screenshots separately from the software license.

## Prepare a release branch

Use the existing checkout if available. Inspect local changes and the remote before editing. Keep other work intact. In a fresh directory, use the following commands.

```sh
gh auth status
gh repo view ysamlan/realm-tally --json visibility,defaultBranchRef,url
gh repo clone ysamlan/realm-tally
cd realm-tally
git status --short --branch
git switch -c prepare-pages
git log --all --stat
git ls-files docs
```

The repository was private at handoff. Check history, branches, issues, PRs, Actions logs and artifacts for private photos, personal names, local paths, secrets and material without redistribution rights. Check image metadata and review screenshots. Keep local camera tests outside the checkout. If anything is sensitive, stop the public release and report it privately. Do not rewrite history, force push or change visibility as a side effect of preparing the PR.

Keep the software under Apache 2.0. Check LICENSE, NOTICE, deployed notices and any upstream licenses against the files actually shipped. Keep the unofficial attribution and avoid publisher logos and copied game art. Keep the README opening focused on why a player would want the app. Put test procedures below usage or in developer docs.

## Test before publishing

Run from the repository root with a current Node LTS and Python 3.

```sh
node check.cjs
node check-groups.cjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local app](http://127.0.0.1:8080/). Also test the project prefix. In a disposable directory, copy docs to a folder called realm-tally, serve its parent and open [the prefixed app](http://127.0.0.1:8080/realm-tally/). Keep relative URLs, including worker imports. Only docs/ is the web root. No bundler, API server, analytics or hosting secrets are needed.

Run the extended checks locally. Two test-only packages are required. The image in the last command should be a private, upright single hand.

```sh
npm install --no-save --package-lock=false onnxruntime-web@1.20.1 @napi-rs/canvas@1.2.1
node check-strength.cjs
node check-table.cjs
node check-rotation.cjs /path/to/hand.jpg
```

- The two-hand sample must yield 260 and 380 with the expected card IDs. Keep these assertions in the tests. The README should lead with the benefit to players.
- Confirm cold-cache mounting under /realm-tally/ loads the worker, det.onnx, rec.onnx, dict.txt, runtime JS, MJS and WASM. Check application/wasm and JavaScript MIME types. Measure time to first scan and memory pressure on a phone. The first scan downloads about 21 MB before caching. Manual entry should still work when OCR cannot load.
- Check fresh English base and Deluxe photos in all quarter turns, mixed directions, rows and separated clumps. Verify a single hand spanning two rows stays together. Move a misplaced card and split a merged group. Test a Necromancer eighth card, conflicting title/strength, a repeated strength, missing digits, penalties, blanking and user choices. A printed number should support a title match or flag a conflict. Never identify by number alone.
- Add and remove cards, clear the search field, close with X and reopen history. Confirm the updated hand and score survived. Check that edits to one player leave the others unchanged.
- The example workflow runs the dependency-free checks. For higher coverage, add locked dev dependencies and npm ci with the two automated OCR checks after reviewing dependencies. Keep personal photo tests local.

In Safari on an iPhone and Chrome on Android, test the camera, photo picker, rotation, cancellation, a broken image, manual entry, the keyboard covering the bottom of the screen, history and reload. Confirm no network request contains image data, player names or scores. Check that the app works when local storage is unavailable or explains the limitation. History stays with the browser origin. It will not migrate from the existing host. Both Pages projects would share the ysamlan.github.io origin, so retain distinct storage keys and keep sensitive data out of storage.

## Configure GitHub Actions

Check for an existing workflow first. Reconcile any overlapping publisher so a push has just one deployment. Save this as `.github/workflows/pages.yml` and check it with actionlint if available. The test job runs on PRs. Only a successful main-branch push or manual main run can publish. Only the deployment job receives Pages write and OIDC permissions.

```yaml
name: Test and publish Pages
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - name: Check static app
        run: |
          test -s docs/index.html
          node check.cjs
          node check-groups.cjs
      - uses: actions/configure-pages@v5
        if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
      - uses: actions/upload-pages-artifact@v4
        if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
        with:
          path: docs
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    concurrency:
      group: pages
      cancel-in-progress: false
    steps:
      - name: Publish
        id: deployment
        uses: actions/deploy-pages@v4
```

## Release and verify

1. Inspect the diff, stage only intended files and run `git diff --cached --check`. Commit, push the branch and open a PR into main when authorized. Confirm a PR run passes without uploading or deploying. Resolve failures before merge.
2. Once the review is clear and the owner authorizes public release, make [the repo](https://github.com/ysamlan/realm-tally) public if still private. Confirm Actions is enabled. Choose **Settings → Pages → Build and deployment → Source → GitHub Actions**. Restrict the github-pages environment to main. If you lack admin access, report the exact settings still needed. Do not create a separate gh-pages branch.
3. Merge the reviewed PR. Watch `gh run list --workflow pages.yml` and `gh run watch RUN_ID --exit-status`. If Pages was enabled after the merge, run `gh workflow run pages.yml --ref main`. Use the deployment job's actual URL. Expect [the project site](https://ysamlan.github.io/realm-tally/).
4. Verify HTTPS and refresh in a signed-out, cold browser. Exercise a real scan, sample, correction and reload. Inspect the network panel for missing assets or HTML served as JavaScript. Replace the README launch link with the working Pages URL and set the repository homepage. Preserve the old deployment until the new one is verified.
5. Report PR, commit, Actions run and live URL, tested devices and unresolved risks. If a release breaks the site, revert the offending changes in a reviewed commit and verify the resulting main deployment. For transient failures, rerun the failed job.

Refer to GitHub's [Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [custom workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). Recheck supported action versions when implementing.
