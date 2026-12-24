# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-16

### Added

- First version of the Bell integration, for the Hitron CODA routers supplied by Bell, Rogers and Vidéotron (Canada, local access): a Router device (reachability, number of connected devices), the `device_connected` and `device_disconnected` scene triggers, the `refresh_devices` scene action, the `router_status` dashboard widget and a "Test the connection" button.
- Descriptions and texts in English, French, German and Spanish.

### Removed

- The demo devices, weather provider and example scene entries of the template.

[Unreleased]: https://github.com/gboulvin/gladys-bell-rogers-videotron-routeurs/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-bell-rogers-videotron-routeurs/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-bell-rogers-videotron-routeurs/releases/tag/v1.1.0
