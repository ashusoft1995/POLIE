# Hossana Citizen Location Verification

The citizen submission APIs can require a fresh browser device location when a verified city boundary is configured. Account creation and access to the citizen forms do not require GPS; the location check runs when a citizen submits a crime, traffic, missing-person, or nomination report.

## Configure the official boundary

No authoritative Hossana City boundary was present in the repository. The bundled `backend/src/main/resources/geojson/hossana-city-boundary.geojson` is an explicitly unconfigured placeholder, not a city polygon. With this placeholder the backend reports that enforcement is inactive and preserves the existing submission flow.

Obtain an approved administrative boundary GeoJSON from the responsible Hossana authority. Do not construct one from a coordinate rectangle or use the sample polygons in unit tests. Configure the backend with `HOSSANA_BOUNDARY_GEOJSON`, using either a filesystem resource URL such as `file:/etc/hcops/hossana-city-boundary.geojson` or a Spring resource URL. The file must contain GeoJSON `Polygon` or `MultiPolygon` geometry, directly or in a `Feature`/`FeatureCollection`, with coordinates ordered longitude then latitude. Once valid polygon geometry is loaded, location checks become active.

The optional settings are:

| Environment variable | Default | Meaning |
| --- | ---: | --- |
| `HOSSANA_LOCATION_MAX_ACCURACY_METERS` | `100` | Maximum accepted GPS accuracy radius |
| `HOSSANA_LOCATION_TOKEN_TTL_SECONDS` | `120` | Lifetime of a signed location-verification token |
| `HOSSANA_LOCATION_MAX_GPS_AGE_SECONDS` | `30` | Maximum age of the browser position when verified |

## Device-location behavior and limits

The browser requests geolocation only after the citizen chooses to submit. It sends latitude, longitude, accuracy, and the browser timestamp to the backend. The backend checks freshness, accuracy, the configured polygon, and the citizen account, then issues a short-lived signed token. Citizen report submissions are rejected unless that token is valid and its verified coordinates remain inside the configured boundary. Device coordinates are carried in the token and are not written into the incident-location fields.

Browser GPS can be spoofed, for example by developer tools, modified clients, or a compromised device. This check is not tamper-proof and does not prove a citizen's identity or residence. It checks only the device coordinates presented by the browser. When GPS is denied, unavailable, or too inaccurate, report submission is blocked; citizens should call 911 for immediate emergencies or contact Hossana City Police through its official support channel to request manual review. There is no automated location-verification bypass.

## Description checks

Crime descriptions are normalized for whitespace and checked on both the frontend and backend for minimum length and meaningful-word count. Certain obvious repeated or keyboard-generated text is rejected; suspicious but less certain long character patterns are accepted and marked `descriptionNeedsReview` for staff review. English, Amharic, and Afaan Oromo text is supported without dictionary-based spelling rejection.
