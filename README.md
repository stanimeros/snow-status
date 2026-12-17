# snow-status

**Live status of every Greek ski centre, reported by the centres themselves, for the platforms that show it.**
Free. [status.ski-greece.gr](https://status.ski-greece.gr)

## What it offers

**For ski centres:** one 8-character passcode, one simple form that works on a phone. Update once and the status reaches every platform with a key: open or closed, road access (open / chains / closed), every lift and slope, the centre's extra services (chalet, sledges, snowmobile...), fresh snow and snow depth at the base, middle and top, and a short note. No account, no app, no cost. Every save is logged, so the centre always knows who changed what and when. Extra services are added for each centre on request.

**For platforms (ski apps, sites, media):** a free JSON API with an API key, in Greek and English, straight from the centres. One integration instead of calling 17 centres. Keys are given to specific platforms on request.

## Ski centres

3-5 Pigadia · Anilio Metsovo · Vigla-Pisoderi · Vasilitsa · Velouchi · Vitsi · Voras-Kaimaktsalan · Elatochori · Ziria · Kalavryta · Lailias · Mainalo · Parnassos · Pertouli · Pelion · Seli · Falakro

## Get access

Free. To ask for a centre passcode or an API key, [open an issue](https://github.com/stanimeros/snow-status/issues/new) with the centre or the app, or email **info@ski-greece.gr**. Passcodes and keys are always sent privately, never in the issue.

Bugs, missing lifts or slopes, ideas: [issues](https://github.com/stanimeros/snow-status/issues).

## API

```
GET https://status.ski-greece.gr/v1/centres
GET https://status.ski-greece.gr/v1/centres/{id}
Authorization: Bearer <key>
```

Poll every 5 minutes (limit: 1 request per minute per key).

Format: [status.ski-greece.gr/docs](https://status.ski-greece.gr/docs)

## Why open source

Anyone can check what the service does with the data: what a centre can send, how it is validated, what is logged and for how long (IP addresses and browsers of saves and wrong passcodes, deleted after 90 days). Passcodes and keys are stored only as hashes and are not in this repository.

## Development

Cloudflare Worker + D1.

```sh
npm install
npm run migrate:local
npm run dev
npm test
```

Centres, lifts, slopes and each centre's optional `services`: `src/centres.json`. Passcodes and keys: `npm run passcode | key | revoke`, stored in `src/access.json` and `.secrets/` (not in git). Changes apply on `npm run deploy`.
