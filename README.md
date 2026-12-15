# Start Page for Home Assistant

Start Page puts your Home Assistant apps and personal links in one searchable directory, with favorites, group shortcuts and optional Uptime Kuma status.

![Start Page with three favorites, all 24 example services in five groups and Uptime Kuma status](docs/images/start-page.png)

The screenshots use [example services](docs/preview-options.json) and simulated monitor readings.

<details>
<summary>See Favorites, Details and Groups on a phone</summary>

[<img src="docs/images/start-page-mobile.png" alt="Favorites and the Home group with descriptions enabled" width="320">](docs/images/start-page-mobile.png)
[<img src="docs/images/start-page-groups.png" alt="Groups menu with service counts and the latest status check" width="320">](docs/images/start-page-groups.png)

</details>

## Install

[![Add the Start Page repository to Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fheidrickla%2Fha-start-page) [![Open Start Page in Home Assistant](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=8e10ddb7_start_page&repository_url=https%3A%2F%2Fgithub.com%2Fheidrickla%2Fha-start-page)

You need Home Assistant with apps on amd64 or aarch64. Uptime Kuma is optional.

1. Select the first button to add this repository, then the second to open Start Page.
2. Choose Install, then Start. Turn on Show in sidebar.
3. Open Start in the sidebar. You should see Home Assistant and running apps that have a web interface.

If Start Page doesn’t appear, open Settings, Apps, Install app. In the menu, choose Repositories and add `https://github.com/heidrickla/ha-start-page`. Reload the store and search for Start Page.

## Try it

Open Start Page’s Configuration tab and add a link under Services. Set Group to `Resources`, Name to `Home Assistant guides` and URL to `https://www.home-assistant.io/docs/`. Save, restart Start Page and reload the page.

Press `/` and type `resources guides`. Search matches words across the group, name, description and address. You should see one result. Star it, then press `Esc` to clear the search. Your shortcut appears in Favorites and the original link stays under Resources. Press `Enter` to open a single search result.

Select a group on the left or open Groups on a phone. Turn on Details to see descriptions. Use the theme button to switch between dark, light and Home Assistant default. The browser saves favorites, Details and theme separately for the sidebar and the direct address, `http://<home-assistant-host>:8090/`. Sidebar links open in a new tab.

## Service status

In Uptime Kuma, create an API key under Settings, API Keys. Enter it in Start Page’s Configuration tab. For each link you want to track, enter the exact monitor name under Uptime Kuma monitor. Save and restart. The group list shows when Start Page last checked Uptime Kuma. If a link says No monitor, check the spelling and capitalization of the monitor name. A service without a monitor still works as a link.

## Options

| Option | Default | Effect |
|---|---|---|
| Title | Home | Toolbar and browser title. |
| Tagline | start here | Short line in the footer. |
| Introduction | a short paragraph | Optional paragraph in the footer. Empty hides it. |
| Discover cards | on | List Home Assistant and each running app with a web interface. A link under Services with the same name takes precedence. |
| Uptime Kuma URL | empty | Leave empty to discover the local app. Enter its URL if Uptime Kuma runs elsewhere. |
| Uptime Kuma API key | empty | Needed for status dots. |
| Verify Uptime Kuma's certificate | on | Check the server certificate before sending the API key over HTTPS. |
| Uptime Kuma CA file | empty | A CA certificate under `/ssl` that signed Uptime Kuma's certificate. |
| Status interval | 30 | Seconds between status reads, 10 to 600. |
| Services | none | Your links with a group, name and URL. Description and Uptime Kuma monitor name are optional. |

Start Page checks for running apps through the Supervisor socket every five minutes. Reload the page to see changes. The container checks its own health at `/healthz`.

See the [app guide](start_page/DOCS.md) for discovery rules, configuration examples and troubleshooting.

## Development and support

[Preview, tests and contributing](docs/development.md) · [Report an issue](https://github.com/heidrickla/ha-start-page/issues) · [MIT license](LICENSE)
