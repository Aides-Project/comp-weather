# Weather for Aides

[简体中文](README.zh-Hans.md)

## Overview

Weather helps you plan a trip or check conditions at a familiar place.
The signed Weather 1.0.0 release uses Open-Meteo for noncommercial
forecasts. Forecasts can be inaccurate. Do not rely on them for
emergencies or safety decisions.

## Features

- Check temperature and precipitation in the Widget. Open the View for
  wind speed and three days of highs and lows.
- Ask Chat about a named Open-Meteo location. Current conditions are
  [model estimates](https://open-meteo.com/en/docs). This forecast has no
  alerts. Forecast times follow the location and the last check uses your
  device’s time zone.
- Refresh Open-Meteo daily on the workspace host. A failed refresh marks
  the previous result stale while the rule remains authorized. Disabling
  the rule clears its cache.

## Getting started

1. Install Weather from Aides’ signed official catalog and add it to an Area.
2. Create a **Forecast location** connection for each place. Give it a
   recognizable name. Enter latitude and longitude in decimal degrees
   (negative for south and west), then choose Celsius or Fahrenheit.
3. Select that connection for **Forecast** or **Current weather** in the Area.
4. For daily updates, authorize **Daily weather** separately in Area settings.
   Review its time zone and run limit, then run it once to fill the cache.

## Examples

Create a connection called **Shanghai** with latitude 31.23, longitude
121.47 and Celsius. Ask Chat “What are the Open-Meteo highs and lows
for Shanghai over the next three days?” Check the last refresh time
before using a cached result.

## Requirements

Weather 1.0.0 requires Aides 0.8.0 or later. It uses native presentation 4.
New forecasts require network access. Open-Meteo needs no account or token.

### Open-Meteo

Data adapted from [Open-Meteo](https://open-meteo.com/) under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The [free service terms](https://open-meteo.com/en/terms) restrict use to
noncommercial purposes below 600 calls per minute, 5,000 per hour and
10,000 per day, subject to a monthly limit of 300,000. Limits can be shared
by app and IP. The data licence and access to the free API are separate.
For commercial use or higher volumes, review [the provider’s plans](https://open-meteo.com/en/pricing)
before deployment. This connector supports only the free endpoint.

Hosts with local weather limits allow up to 60 Open-Meteo attempts per
minute and 360 per hour across locations in one server process. Refreshes,
conditional requests and retries count. A service limit may apply sooner.
Wait after a rate limit. Do not retry repeatedly or change sources to
bypass a limit.

## Permissions

Manual entry needs no system location permission. Weather reads no
favorites from the Weather app and writes no user records.

Authorize a read for the selected location. The workspace host sends the
coordinates, temperature unit and fixed forecast parameters to
[Open-Meteo](https://open-meteo.com/en/docs). Daily refresh requires
separate approval.

## Development

### Weather 1.2.0 (unreleased)

The development build needs Aides 0.8.6 or later with `chatSummary:1`,
`widgetPresentation:1` and Apple host capability v1. The signed 1.0.0
package is unchanged.

In **Edit widgets**, preview **Open-Meteo now** or **Apple Weather now**
in small (1×1), medium (2×1, default) or large (2×2). Open-Meteo shows
a sample temperature and precipitation amount. Apple Weather shows
sample conditions and a feels-like temperature. Both previews use
fictional readings offline without accessing your location or accounts.
Live forecasts still require a connection to the selected source.

After an authorized Open-Meteo read, the temporary Chat card shows the
current temperature and unit, local forecast time and time zone, and
three days of lows and highs. Day 1 is the first date in that forecast,
even when you are reading a cached report. Check the source status and
last check time before making plans. The card credits Open-Meteo under
CC BY 4.0. It contains no coordinates and never polls. To see dates,
wind and precipitation, open the View for the same connection if it is
available. Expired or revoked access requires a fresh authorized read.

The Apple Weather shortcut opens its native View only when you choose
it. No Apple weather data is included in the card.

### Choosing a source

In this development build, **Forecast location** is called
**Open-Meteo location**. Review existing bindings when upgrading.
For **Apple Weather location**, choose an eligible Mac and enter the
coordinates, IANA time zone (such as Asia/Shanghai) and temperature unit
on that Mac. Select the source again to change location. Each source
needs a separate connection. A failed forecast never switches providers.

The separate Apple Weather View and Widget use a native panel. The View
shows current conditions, up to 24 hourly and 10 daily forecasts, and
available regional alerts. Forecasts and updates use the location’s time
zone. Temperature and feels-like readings share the chosen unit. Wind is
in km/h, visibility in km and precipitation intensity in mm/h. Humidity
and precipitation chances are percentages. Sunrise or sunset can be absent.

Unavailable alerts and no reported alerts are distinct. The panel keeps
the issuing agency, original text and Apple details link for each alert.
It hides expired reports and forecasts missing the
[official mark or legal link](https://developer.apple.com/weatherkit/).

For Apple Weather in development, the selected Mac sends the coordinates
to Apple. The native panel receives the forecast without coordinates.
Only the host can reuse a valid result for up to five minutes or until
the source expires, whichever comes first. Apple forecasts stay out of
Chat, automations, scripts, datasets and package polling. See
[WeatherKit terms, Attachment 8](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/).

Keep Weather 1.0.0 on earlier compatible hosts. Apple Weather requires
eligible signed builds on both the selected Mac and the Mac displaying the forecast.
Apple checks access when the selected Mac requests weather. Availability
also depends on region, network and quota.

The [App ID settings](https://developer.apple.com/help/account/services/weatherkit/)
must enable both service and capability. Check the [macOS distribution matrix](https://developer.apple.com/help/account/reference/supported-capabilities-macos/)
and provisioning profile. An ad hoc signature or Developer ID alone does
not qualify. If the source is unavailable, check the selected Mac and
connection or choose Open-Meteo separately.

[WeatherKit](https://developer.apple.com/weatherkit/) includes up to 500,000
API calls per month for the entire Apple Developer Program membership.
Hosts with local weather limits allow one forecast attempt per location
grant per minute and up to 8 per minute and 300 per hour across one
desktop process. Attribution can require a separate request. Local
limits cannot measure the shared balance. This component never changes
subscriptions.

### Reproduce the development checks

Use Node.js 24.12 or later. Until the [workflow pin](.github/workflows/check.yml)
supports `connectors/` and `widgetPresentation:1`, set `AIDES_COMPONENT_CLI`
to the absolute path of `cli/index.mts` in a compatible local checkout.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="${AIDES_COMPONENT_CLI:-$PWD/.aides-tools/cli/index.mts}"
for step in inspect validate locales test package; do node "$AIDES_COMPONENT_CLI" "$step"; done
for fixture in test/fixtures/contracts*.json; do node "$AIDES_COMPONENT_CLI" test component "$fixture"; done
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/fb38dca1f923a86fb6eb452a2a873de701b58a26/docs/development.md#reproduce-an-isolated-installation)
to test installation, upgrade and removal. Fixtures use synthetic data.
Their URLs are placeholders. Offline Apple Weather View previews show binding guidance. Live Apple
Weather data requires a trusted native result.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and [development checklist](AGENTS.md).
Update the [changelog](CHANGELOG.md) for user-visible changes. Official
GitHub Releases are for reading and subscribing to changes. Install
official components only through the signed Aides catalog.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
Open-Meteo data and Apple Weather content have their own terms above.
