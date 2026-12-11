# Developing and contributing

```bash
python -m pip install ruff pytest yamllint shellcheck-py
ruff check . && ruff format --check . && python -m pytest
theme-sync check start_page/www/airgap-theme
python start_page/server.py --options docs/preview-options.json --www start_page/www --port 8090
```

The tests need Python 3.14, the version of the app image.

The page's look is airgap-theme, vendored byte for byte in `start_page/www/airgap-theme`; `theme-sync` (built in the airgap-theme repository) copies a new version in with `theme-sync copy start_page/www/airgap-theme` and `check` fails when the copy differs. `styles.css` holds only this page's layout.

`docs/preview-options.json` is the same shape the Supervisor writes to `/data/options.json`. The local preview opens without a Supervisor socket or token, so it shows only the cards under `services`.

## Contributing

Open an issue before a large change. A change passes `ruff check`, `ruff format --check`, `yamllint`, `shellcheck start_page/run.sh`, `pytest` and `theme-sync check` as above; the CI runs the same steps and builds the image for amd64 and aarch64. Commit messages follow Conventional Commits (`type(scope): description`). A change to the add-on's behavior also gets a line in `start_page/CHANGELOG.md`.
