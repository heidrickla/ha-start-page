# Start Page for Home Assistant

A Home Assistant app that puts every home service on one page: grouped link cards with a filter and a dark, light or Home Assistant default theme, in the Home Assistant sidebar and on a port of its own. Home Assistant and each running app with a web interface get a card without typing; Uptime Kuma, when installed, colours each card's status dot.

## Screenshots

![Start Page dashboard with six example services in two groups, showing up and down statuses](docs/images/start-page.png)

The preview uses six example services and simulated Uptime Kuma responses. Five services are up and Media is down. [See the phone layout](docs/images/start-page-mobile.png). In Home Assistant, discovered app cards appear automatically; monitored cards show both a status dot and a written verdict.

## Install

[![Open your Home Assistant instance and show the add app repository dialog with a specific repository URL pre-filled.](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fheidrickla%2Fha-start-page)

[![Open your Home Assistant instance and show the Start Page app.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=8e10ddb7_start_page&repository_url=https%3A%2F%2Fgithub.com%2Fheidrickla%2Fha-start-page)

Requires Home Assistant with apps on amd64 or aarch64. Automatic app and Uptime Kuma discovery uses the Supervisor's add-on Unix socket. Uptime Kuma is optional.

1. Select the first button to add this repository, then the second to open Start Page.
2. Select Install, then Start.
3. Turn on Show in sidebar, then open Start.
4. For monitored status, make an API key in Uptime Kuma (Settings, API Keys) and paste it into Uptime Kuma API key on the Configuration tab, then restart. Until then the overview status line and the app's log say what is missing: no Uptime Kuma, or no API key.

Cards for Home Assistant and its apps appear on their own, and an app started later gets its card within five minutes. Cards of your own go under Services on the Configuration tab. A page with no cards says how to add them.

## Options

| Option | Default | Effect |
|---|---|---|
| Title | Home | Main page heading and browser title. |
| Tagline | start here | The small line under the title. |
| Introduction | a short paragraph | The paragraph above the cards. Empty hides it. |
| Discover cards | on | A card for Home Assistant and one for each running app with a web interface, refreshed every five minutes. A card under Services with the same name replaces the discovered one. |
| Uptime Kuma URL | empty | Empty finds the Uptime Kuma app on this Home Assistant. Set it for an Uptime Kuma elsewhere. |
| Uptime Kuma API key | empty | Needed for status dots. |
| Verify Uptime Kuma's certificate | on | On an `https` URL the key is sent only to a certificate that verifies. |
| Uptime Kuma CA file | empty | A CA certificate under `/ssl` that signed Uptime Kuma's certificate. |
| Status interval | 30 | Seconds between status reads, 10 to 600. |
| Services | none | Cards of your own: group, name, URL, and optionally a description and the Uptime Kuma monitor name. |

The image has a Docker health check on `/healthz`, which the Supervisor's watchdog follows.

The Documentation tab of the app has the details: [start_page/DOCS.md](start_page/DOCS.md).

## Developing

Setup, the local preview command and the checks are in [docs/development.md](docs/development.md), which also holds the contribution guide.

## Licence and help

MIT. See `LICENSE`. Report problems and ask questions in the [issue tracker](https://github.com/heidrickla/ha-start-page/issues).
