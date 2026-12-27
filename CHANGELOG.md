# Changelog

## Unreleased

### Added

- Preview Open-Meteo and Apple Weather widgets in three sizes. Each
  preview uses offline examples in English and Simplified Chinese.

### Upgrade

- The development package requires Aides 0.8.6 or later for the
  `connectors/` directory and `widgetPresentation:1`. Connections and
  permissions remain unchanged.

## 1.2.0

### Added

- See the authorized Open-Meteo forecast in a temporary Chat card. Check
  the location time zone, temperature unit, three days of lows and highs,
  cache status, last check and source credit.
- Open the Apple Weather View from Chat without sending Apple forecasts
  to Chat or granting the Agent access.
- Choose Apple Weather for a specific location on an eligible Mac. Its
  native View and Widget show attributed forecasts and available regional
  alerts. The selected Mac sends the coordinates to Apple.

### Improved

- Identify Open-Meteo in the View, Widget and Chat. Its location settings,
  three-day forecast and optional daily refresh remain independent.
- Explain the free Open-Meteo endpoint, location transfer and separate
  provider limits in English and Simplified Chinese. Keep source and
  licence references with displayed forecasts and Chat results.

### Fixed

- Reject unexpected Open-Meteo units, dates and cache states before display.

### Upgrade

- Use Aides 0.8.3 or later with chat cards and Apple capability v1.
  Review existing bindings after upgrading. No dataset migration or
  automatic source change is needed.

## 1.0.0

### Added

- Check a read-only three-day Open-Meteo forecast in the View and current conditions
  in the Widget. Ask Chat about an authorized location or approve an
  optional daily refresh on the workspace host.
- Weather uses no dataset and requires no migration.
