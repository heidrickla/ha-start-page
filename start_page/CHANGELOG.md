# Changelog

## Unreleased

- The README screenshots are retaken from the current page.
- The app guide uses an example address for the router link and spells License in American English.

## 0.6.0

- Replace the title panel and service cards with a compact directory. Jump to groups from the sidebar or the Groups menu on small screens.
- Star services to keep them in Favorites. Turn on Details to show descriptions. The browser remembers both choices for this site.
- Search names, groups, descriptions and addresses together. Press Enter to open a single result. Page text and monitor updates no longer affect matches.
- See the directory, phone layout and Groups menu in the updated README screenshots.

## 0.5.0

- Use the Supervisor Unix socket to discover apps and Uptime Kuma, with TCP access disabled in the add-on manifest.
- Refresh the desktop and mobile screenshots.

## 0.4.1

- Vendor airgap-theme 1.3.1: light-mode cyan reaches 4.5:1 contrast, so cyan text and the primary button read on every light surface; in Home Assistant default mode, card-heading asides lose their letter-spacing and tiles their tinted gradient.
- The phone screenshot is retaken with the current theme toggle.

## 0.4.0

- The theme toggle cycles dark, light and Home Assistant default (airgap-theme 1.3.0). Default mode shows the page in Home Assistant's colors and body font, read from the frontend around the ingress page, with the page's own labels, counts and status words in that font too. The toggle names the next mode; dark stays the first-visit mode, and the choice is kept in the browser.

## 0.3.2

- The vendored airgap-theme is 1.2.1 (tracked by `theme-sync check`). The README gains requirements and a development guide.

## 0.3.1

- The page wears the shared airgap theme (airgap-theme 1.0.0, vendored in `www/airgap-theme`): the animated background, its cards, buttons, badges and banners; dark by default, with the light toggle remembered per browser. Layout and behavior are unchanged.

## 0.3.0

- Discovered cards: Home Assistant and each running app with a web interface get a card without typing, kept up to date every five minutes. `discover_cards` turns them off; a card under `services` with the same name replaces a discovered one. The app reads the Supervisor with the default role (`hassio_api`).
- An empty `uptime_kuma_url` finds the Uptime Kuma app on the same Home Assistant.
- The footer and the log say what is missing for status dots: no Uptime Kuma, or no API key.
- The page says how to add cards when it has none.
- `services` starts empty.
- The image builds from `ghcr.io/home-assistant/base:3.24` (Python 3.14) for every architecture from the `Dockerfile`; `build.yaml` is gone.
- A Docker health check replaces the `watchdog` URL; the Supervisor's watchdog follows it.
- The deprecated `advanced` key and the keys holding default values are gone from `config.yaml`; every option, including each field of `services`, has a translated name and description.

## 0.2.0

- Uptime Kuma's certificate is verified on an `https` URL before the key is sent: `uptime_kuma_ca_file` (a file under `/ssl`, mapped read-only) or the system store; `uptime_kuma_verify_tls` off accepts any certificate.
- `/status.json` carries the monitors the cards name, and no others.

## 0.1.0

- First release: grouped link cards from the add-on options, filter, theme toggle, ingress panel and host port 8090, status dots read from Uptime Kuma's `/metrics` with an API key.
- Cards open in a new tab when the page is framed by Home Assistant ingress, and in the same tab at top level.
