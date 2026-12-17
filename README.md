# snow-status

Live status of Greek ski centres, updated by the centres: [status.ski-greece.gr](https://status.ski-greece.gr)

## Access

API key or centre passcode: **info@ski-greece.gr**. Free.

## API

```
GET https://status.ski-greece.gr/v1/centres
GET https://status.ski-greece.gr/v1/centres/{id}
Authorization: Bearer <key>
```

Poll every 5 minutes (limit: 1 request per minute per key).

Format: [status.ski-greece.gr/docs](https://status.ski-greece.gr/docs)

## Development

Cloudflare Worker + D1.

```sh
npm install
npm run migrate:local
npm run dev
npm test
```

Centres, lifts, slopes: `src/centres.json`. Passcodes and keys: `npm run passcode | key | revoke`, stored in `src/access.json` and `.secrets/` (not in git). Changes apply on `npm run deploy`.
