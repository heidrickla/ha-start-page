# Developing and contributing

```bash
python -m pip install ruff pytest yamllint shellcheck-py
ruff check . && ruff format --check . && python -m pytest
theme-sync check start_page/www/airgap-theme
python start_page/server.py --options docs/preview-options.json --www start_page/www --port 8090
```

The tests need Python 3.14, the version of the app image.

The page's look is airgap-theme, vendored byte for byte in `start_page/www/airgap-theme`; `theme-sync` (built in the airgap-theme repository) copies a new version in with `theme-sync copy start_page/www/airgap-theme` and `check` fails when the copy differs. `styles.css` holds only this page's layout.

`docs/preview-options.json` is the same shape the Supervisor writes to `/data/options.json`. The local preview opens without a Supervisor socket or token, so it shows only the links under `services`. The screenshots use this list with `uptime_kuma_url` pointed at a local stand-in that serves Uptime Kuma's `/metrics` text for the named monitors, and `uptime_kuma_api_key` set to any test value.

## Browser check

With Node.js and Playwright available, run `node tests/navigation.cjs`. To use a separate Chromium executable, set `PW_CHROME` to its path. The check serves the local page from intercepted browser requests at a nested path. It exercises group jumps, favorites, search, keyboard focus, theme controls and sidebar popups without contacting a service.

For a temporary Playwright installation on Linux, run

```bash
tools=$(mktemp -d)
npm install --prefix "$tools" --no-save playwright
"$tools/node_modules/.bin/playwright" install chromium
NODE_PATH="$tools/node_modules" node tests/navigation.cjs
```

The add-on itself uses plain HTML, CSS and JavaScript.

## Contributing

Open an issue before a large change. A change passes `ruff check`, `ruff format --check`, `yamllint`, `shellcheck start_page/run.sh`, `pytest` and `theme-sync check` as above; Forge CI runs the Python and lint checks and builds and starts the image for amd64 and aarch64. Run the browser check locally for UI changes. Commit messages follow Conventional Commits (`type(scope): description`). A change to the add-on's behavior also gets a line in `start_page/CHANGELOG.md`.
