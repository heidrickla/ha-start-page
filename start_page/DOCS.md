# Start Page

Every home service on one page, with live status from Uptime Kuma.

## Setup

1. Install and start the app.
2. Turn on Show in sidebar, then open Start.
3. For status dots, make an API key in Uptime Kuma (Settings, API Keys), paste it into Uptime Kuma API key on the Configuration tab, and restart the app.

Start Page lists Home Assistant and each running app with a web interface. Add your own links under Services.

## Navigate

| Action | How |
|---|---|
| Keep a link at the top | Select the star beside it. Select the star again to remove the shortcut. The original link stays in its group. |
| Jump to a group | Select the name on the left or open Groups on a narrow screen. A jump clears the search. |
| See descriptions | Toggle Details in the toolbar. Status stays visible either way. |
| Search | Press `/` or use the search field. Each word can match the name, group, description or address. Results include each service once. |
| Open a single result | Press Enter in the search field when exactly one service matches. |
| Clear search | Press Escape or clear the field. Escape closes the Groups menu first. |
| Switch theme | Use the toolbar to cycle through dark, light and Home Assistant default. |

Favorites appear in the order you star them. The browser saves their identifiers, the Details setting and the theme for the current site. The sidebar and port 8090 have separate settings. If the browser blocks storage, your choices last until reload.

## What it serves

| Path | Content |
|---|---|
| `/` | Searchable directory, favorite links and group navigation. |
| `/services.json` | Configured and discovered services with stable identifiers. |
| `/status.json` | Uptime Kuma's verdict for each monitor a link names, refreshed every `status_interval` seconds. |
| `/healthz` | `ok`, for the container health check the Supervisor's watchdog follows. |

Reachable two ways, same server:

| Way | Where |
|---|---|
| Sidebar | Sign in to Home Assistant and open Start. Links open in a new tab. |
| Port | `http://<home assistant>:8090/` on the LAN, or as the origin for a tunnel hostname. Links open in the same tab. |

The Uptime Kuma key stays in the app. Only monitors assigned to services appear in `status.json`.

## Discovered services

With Discover cards on, the app reads the Supervisor every five minutes. Reload to see changes in the Home Assistant group.

| Link | Opens |
|---|---|
| Home Assistant | Home Assistant itself. |
| Each running app with ingress | The app's page in Home Assistant. |
| Each running app with a web UI port | The app's web UI on the host the page was opened from, as Open Web UI does. |

In the sidebar, Home Assistant's address is the one the page was opened on. On the port, it is the same host on Home Assistant's own port. To override a discovered address, add a link with the same name under Services.

## Options

| Option | Default | Effect |
|---|---|---|
| `title` | Home | Toolbar and browser title. |
| `tagline` | start here | Short line in the footer. |
| `lede` | a short paragraph | Optional paragraph in the footer. Empty hides it. |
| `discover_cards` | true | Links for Home Assistant and its running apps, as above. |
| `uptime_kuma_url` | | Base URL of Uptime Kuma as the app reaches it. Empty finds the Uptime Kuma app on this Home Assistant (its address on the internal network). |
| `uptime_kuma_api_key` | | An API key from Uptime Kuma, Settings, API Keys. Needed for status dots. |
| `uptime_kuma_verify_tls` | true | On an `https` URL the key is sent only to a certificate that verifies. Off accepts any certificate. |
| `uptime_kuma_ca_file` | | A CA certificate file under `/ssl` (mapped read-only) that signed Uptime Kuma's certificate. Empty uses the system store. |
| `status_interval` | 30 | Seconds between status reads, 10 to 600. |
| `services` | none | Your own links, shown before the discovered ones. |

Each service:

| Field | Required | Meaning |
|---|---|---|
| `group` | yes | Section heading. Sections appear in the order their first link does. |
| `name` | yes | Link text. |
| `url` | yes | Absolute `http` or `https` URL. |
| `description` | no | Text shown when Details is on. |
| `monitor` | no | The monitor's name in Uptime Kuma, exactly as shown there. Shows a status dot and a word. |

In the Configuration tab's YAML view, for example:

```yaml
services:
  - group: Network
    name: Router
    url: https://router.example
    description: The gateway
    monitor: Router
  - group: Elsewhere
    name: Cloudflare
    url: https://dash.cloudflare.com
```

A link with no name, a relative URL or a URL already on the page is left off and listed at the foot of the page and in the log.

## Dots

| Dot | Meaning |
|---|---|
| green | Uptime Kuma reports the monitor up. |
| red | down. |
| amber | pending or in maintenance. |
| gray | no monitor of that name in Uptime Kuma (the tooltip says which). |
| dimmed | Last known status. The group list shows when Uptime Kuma stopped responding. |

Only links with a `monitor` have a dot. The tooltip carries the response time and the check time. The browser reads status from Start Page without probing your services.

## Changing links

Open Settings, Apps, Start Page, Configuration. Save changes and restart Start Page. A configured link keeps its star when you change its name or group. If you change its URL, star the new destination. Discovered apps keep their stars by app identifier.

## Troubleshooting

Check the group list, the bottom of the page and the app log.

| Message or log | Cause | Fix |
|---|---|---|
| No Uptime Kuma found | No Uptime Kuma app installed and `uptime_kuma_url` empty | Install the Uptime Kuma app, or set `uptime_kuma_url`. |
| Uptime Kuma needs an API key | `uptime_kuma_api_key` empty | Make a key in Uptime Kuma, Settings, API Keys; set it and restart. |
| Unreachable, HTTP 401 | Wrong or revoked key | Make a new key in Uptime Kuma; an existing key cannot be read back. |
| Unreachable, connection refused | URL wrong for the app's network | Use the host's LAN address and Uptime Kuma's host port, not `localhost`. |
| One link says No monitor | The name differs from Uptime Kuma's | Copy the monitor name exactly; it is case-sensitive. |
| No services yet, apps could not be read | The Supervisor did not answer | The message names the answer; restart the app. |
| Link missing | It was dropped as invalid | Read the foot of the page or the app log. |

## License

MIT.
