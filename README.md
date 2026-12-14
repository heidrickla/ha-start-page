# Start Page for Home Assistant

Start Page puts your Home Assistant apps and other services in a searchable directory with favorites, group shortcuts and optional Uptime Kuma status.

## Screenshots

![Start Page with three favorites, five service groups and Uptime Kuma status](docs/images/start-page.png)

[Phone layout](docs/images/start-page-mobile.png) with the same [example services](docs/preview-options.json) and simulated monitor readings.

Star a link to keep it at the top. Choose a group on the left or open Groups on a phone. Details shows descriptions. Press `/` to search, `Enter` to open a single match or `Esc` to clear the search.

## Install

[![Open your Home Assistant instance and show the add app repository dialog with a specific repository URL pre-filled.](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fheidrickla%2Fha-start-page)

[![Open your Home Assistant instance and show the Start Page app.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=8e10ddb7_start_page&repository_url=https%3A%2F%2Fgithub.com%2Fheidrickla%2Fha-start-page)

Requires Home Assistant with apps on amd64 or aarch64. Automatic app and Uptime Kuma discovery uses the Supervisor's add-on Unix socket. Uptime Kuma is optional.

1. Select the first button to add this repository, then the second to open Start Page.
2. Select Install, then Start.
3. Turn on Show in sidebar, then open Start.
4. For monitored status, make an API key in Uptime Kuma (Settings, API Keys) and paste it into Uptime Kuma API key on the Configuration tab, then restart. The group list shows setup instructions or the last check time.

Open Start from the sidebar or use `http://<home assistant>:8090/` on your network. Start Page discovers running apps every five minutes. Reload to see changes. Add personal links under Services in Configuration. Favorites and Details are saved separately for each browser and site address.

## Options

| Option | Default | Effect |
|---|---|---|
| Title | Home | Toolbar and browser title. |
| Tagline | start here | Short line in the footer. |
| Introduction | a short paragraph | Optional paragraph in the footer. Empty hides it. |
| Discover cards | on | List Home Assistant and each running app with a web interface. A link under Services with the same name takes precedence. |
| Uptime Kuma URL | empty | Empty finds the Uptime Kuma app on this Home Assistant. Set it for an Uptime Kuma elsewhere. |
| Uptime Kuma API key | empty | Needed for status dots. |
| Verify Uptime Kuma's certificate | on | On an `https` URL the key is sent only to a certificate that verifies. |
| Uptime Kuma CA file | empty | A CA certificate under `/ssl` that signed Uptime Kuma's certificate. |
| Status interval | 30 | Seconds between status reads, 10 to 600. |
| Services | none | Your links with a group, name and URL. Description and Uptime Kuma monitor name are optional. |

The image has a Docker health check on `/healthz`, which the Supervisor's watchdog follows.

The Documentation tab of the app has the details: [start_page/DOCS.md](start_page/DOCS.md).

## Developing

Setup, the local preview command and the checks are in [docs/development.md](docs/development.md), which also holds the contribution guide.

## Licence and help

MIT. See `LICENSE`. Report problems and ask questions in the [issue tracker](https://github.com/heidrickla/ha-start-page/issues).
