# Intake Racing API

Java/Spring Boot backend for the racing and sim-racing app prototype.

## Run

```powershell
cd D:\codex\racing2\backend
mvn spring-boot:run
```

Base URL: `http://localhost:8080`

Local database: H2 file database at `backend/data/intake-racing`.

H2 console: `http://localhost:8080/h2-console`

JDBC URL:

```text
jdbc:h2:file:./data/intake-racing;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE
```

Prototype user identity uses the `X-User-Id` header. If the header is missing, the backend uses `demo-user`.

## Verification

```powershell
cd D:\codex\racing2\backend
mvn test
```

The smoke tests cover home aggregation, motorsport data, sim equipment comparison/correction, posting, commenting, saved content, and driver ratings.

## Main API

Health:

- `GET /api/health`

Home and focus:

- `GET /api/home`
- `GET /api/home/race-spotlight`
- `GET /api/focus/feed`
- `GET /api/me/focus-feed`

News and content CMS:

- `GET /api/news`
- `GET /api/news/{id}`
- `GET /api/content?kind=&seriesId=&status=`
- `POST /api/content`
- `PUT /api/content/{id}`
- `DELETE /api/content/{id}`

Motorsport:

- `GET /api/motorsport/series`
- `GET /api/motorsport/series/{seriesId}/news`
- `GET /api/motorsport/series/{seriesId}/articles?kind=ANALYSIS`
- `GET /api/motorsport/series/{seriesId}/circuits`
- `GET /api/motorsport/series/{seriesId}/teams`
- `GET /api/motorsport/series/{seriesId}/drivers`
- `GET /api/motorsport/series/{seriesId}/schedule?year=2026`
- `GET /api/motorsport/series/{seriesId}/standings?type=DRIVERS`
- `GET /api/motorsport/series/{seriesId}/media?type=VIDEO`
- `GET /api/motorsport/series/{seriesId}/results?kind=RACE_RESULT`
- `GET /api/motorsport/series/{seriesId}/live-data?kind=TELEMETRY_SNAPSHOT`
- `GET /api/motorsport/races/{raceId}/live`
- `GET /api/motorsport/races/{raceId}/results?session=Race`
- `GET /api/motorsport/races/{raceId}/telemetry`
- `GET /api/motorsport/races/{raceId}/driver-ratings`
- `POST /api/motorsport/races/{raceId}/driver-ratings`

Community:

- `GET /api/community/posts`
- `POST /api/community/posts`
- `GET /api/community/posts/{id}`
- `GET /api/community/posts/{id}/comments`
- `POST /api/community/posts/{id}/comments`
- `POST /api/community/posts/{id}/like`
- `POST /api/community/posts/{id}/report`
- `POST /api/community/authors/{author}/follow`
- `POST /api/community/authors/{author}/block`
- `GET /api/community/following`
- `GET /api/community/blocked`
- `GET /api/community/reports`

Sim racing:

- `GET /api/sim/hub`
- `GET /api/sim/equipment?type=base&brand=Moza`
- `GET /api/sim/equipment/{id}`
- `GET /api/sim/equipment/categories`
- `GET /api/sim/equipment/types`
- `GET /api/sim/equipment/brands`
- `GET /api/sim/equipment/brand-directory`
- `GET /api/sim/equipment/compare?ids=eq-r12,eq-p1000`
- `POST /api/sim/equipment/{equipmentId}/corrections`
- `GET /api/sim/games/categories`
- `GET /api/sim/games?category=GT`
- `GET /api/sim/games/{id}`
- `GET /api/sim/tracks?gameId=game-acc`
- `GET /api/sim/cars?gameId=game-acc`
- `GET /api/sim/activities?kind=LEAGUE`
- `GET /api/sim/setup-templates?game=ACC`
- `GET /api/sim/setup-shares?game=ACC`
- `GET /api/sim/compatibility?equipmentId=eq-r12&gameId=game-acc`
- `GET /api/sim/rig-showcases`
- `GET /api/sim/buying-guides`
- `GET /api/sim/second-hand?status=open`

Profile and user library:

- `GET /api/me/profile`
- `PUT /api/me/profile`
- `PATCH /api/me/focus/{entityId}`
- `GET /api/me/saved`
- `GET /api/me/saved/content`
- `POST /api/me/saved/toggle`
- `GET /api/me/comments`
- `GET /api/me/notifications`
- `PATCH /api/me/notifications/{id}/read`
- `PATCH /api/me/notifications/read-all`

Feedback:

- `GET /api/feedback`
- `GET /api/feedback/{id}`
- `POST /api/feedback`
- `POST /api/feedback/{id}/vote`
- `PATCH /api/feedback/{id}`
- `GET /api/feedback/{id}/comments`
- `POST /api/feedback/{id}/comments`

Search and generic interactions:

- `GET /api/search?q=Ferrari`
- `GET /api/comments?targetType=NEWS&targetId=news-ferrari-monza`
- `POST /api/comments`
- `POST /api/comments/{id}/like`
- `POST /api/interactions/{action}`
- `POST /api/interactions/{action}/toggle`
- `GET /api/interactions/{action}/count?targetType=POST&targetId=post-r12-r16`

External F1 data:

- `GET /api/external/f1/providers`
- `GET /api/external/f1/jolpica/current/races`
- `GET /api/external/f1/jolpica/2026/1/results`
- `GET /api/external/f1/jolpica/2026/1/qualifying`
- `GET /api/external/f1/jolpica/2026/1/laps`
- `GET /api/external/f1/jolpica/2026/1/pitstops`
- `GET /api/external/f1/openf1/drivers?session_key=latest`
- `GET /api/external/f1/openf1/laps?session_key=latest&driver_number=44`
- `GET /api/external/f1/openf1/car_data?session_key=latest&driver_number=44`

The admin page at `http://localhost:3000/admin` can preview these free/no-key providers and import schedule, driver, team, circuit, result, lap, pit-stop, weather, telemetry, race-control, and team-radio snapshots into the local content library.

## Production Notes

This backend is intentionally prototype-friendly: it uses a flexible `ContentRecord` model so the frontend can keep iterating quickly. When the product direction stabilizes, the H2 datasource can be replaced with PostgreSQL and high-volume domains can be split into dedicated tables for articles, races, equipment, posts, and ratings.
