# snow-status

**Live status of every Greek ski centre, reported by the centres themselves, for the platforms that show it.**
Free. [status.ski-greece.gr](https://status.ski-greece.gr)

## What it offers

**For ski centres:** one 8-character passcode, one simple form that works on a phone. Update once and the status reaches every platform with a key: open or closed, road access (open / chains / closed), every lift and slope, the centre's extra services (chalet, sledges, snowmobile...), fresh snow and snow depth at the base, middle and top, and a short note. No account, no app, no cost. Every save is logged, so the centre always knows who changed what and when. Extra services are added for each centre on request.

**For platforms (ski apps, sites, media):** a free JSON API with an API key, in Greek and English, straight from the centres. One integration instead of calling 17 centres. Keys are given to specific platforms on request.

## Ski centres

3-5 Pigadia · Anilio Metsovo · Vigla-Pisoderi · Vasilitsa · Velouchi · Vitsi · Voras-Kaimaktsalan · Elatochori · Ziria · Kalavryta · Lailias · Mainalo · Parnassos · Pertouli · Pelion · Seli · Falakro

## Get access

Free. To ask for a centre passcode or an API key, email **info@ski-greece.gr** with the centre or the platform, and for a key, how the data will be shown. Passcodes and keys are sent only by email.

Bugs, missing lifts or slopes, ideas: [issues](https://github.com/stanimeros/snow-status/issues).

## API

```
GET https://status.ski-greece.gr/v1/centres
Authorization: Bearer <key>
```

Every centre in one request. 1 request per 5 minutes per key.

Format: [status.ski-greece.gr/docs](https://status.ski-greece.gr/docs)

## Why open source

So anyone can see exactly what the service does with the data: what a centre can send, how it is checked, what is logged and for how long (IP addresses and browsers of saves and wrong passcodes, deleted after 90 days). Passcodes and keys are stored only as hashes and are not in this repository.

## License

[MIT](LICENSE)
