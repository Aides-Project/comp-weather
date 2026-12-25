# Changelog

## Unreleased

Planned for 1.1.0.

### Added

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

- Use a host with Apple capability v1. Review existing bindings after
  upgrading. No dataset migration or automatic source change is needed.

## 1.0.0

### Added

- Check a read-only three-day Open-Meteo forecast in the View and current conditions
  in the Widget. Ask Chat about an authorized location or approve an
  optional daily refresh on the workspace host.
- Weather uses no dataset and requires no migration.
