# Service Request Form

A public service intake form built on Google Apps Script. Residents submit their
details from a phone with no Google login, the entry lands in a spreadsheet in a
fixed shape, and the region codes are attached automatically so the data can be
grouped without a cleaning pass.

This is a reference implementation. Region names, village lists, region codes and
the spreadsheet ID are placeholders. No real resident data, deployment URL or
institutional logo is included.

## The problem

A printed intake form gets replaced by a web form, and three things break:

- Region data is not entered consistently. The same district arrives with five
  spellings, and codes are typed in by hand or not at all.
- Columns get destroyed by spreadsheets. A region code of `010` becomes `10`, a
  phone number starting with `0` loses its leading zero, and the join to the
  official region list fails months later.
- Someone has to reconcile. Without region codes attached at submit time, every
  report starts with a manual matching pass.

The form exists to make those impossible rather than to be fixed later.

## What this does

`LOKASI` defines the district to village tree, and `MFD_KODE` maps each village
to its district code, village code and region ID. The browser renders cascading
selects from that tree; the server re-derives the codes from the submitted names
instead of trusting the payload, so a tampered request cannot inject a code.

Columns that look numeric are written as text. Region codes keep their leading
zeros, phone numbers stay intact, and the exported sheet can be joined directly
against the official region list.

## Design decisions

The server never trusts the browser for codes.
  The district and village names are submitted; the codes are looked up
  server-side in `MFD_KODE`. A request with a consistently wrong name pair is
  rejected rather than silently stored against the wrong region.

Numeric identifiers are forced to text on write.
  `setNumberFormat('@')` on the affected columns. This is the difference between
  a dataset that can be joined later and one that needs a manual repair pass.

One spreadsheet row is the unit of truth.
  Submission writes a single append with all derived fields already present, so
  there is no partial state where a row exists without its codes.

The form is anonymous by design.
  `access: ANYONE_ANONYMOUS` in `appsscript.json`, no Google sign-in, because the
  population filling this in does not have institutional accounts.

## Layout

```
Code.gs            server: region lookup, validation, append, formatting
Index.html         the form itself
QR.html            printable poster page with the QR code
logo.html          placeholder institutional mark (replace with your own)
appsscript.json    web app manifest
handover/          operator guide for whoever runs it
```

## Setup

1. Create a Google Sheet with a sheet named `Pendataan`.
2. Put its ID in `SPREADSHEET_ID` in `Code.gs`.
3. Set the region tree in `LOKASI` and the codes in `MFD_KODE`.
4. Deploy as a web app (`Execute as: Me`, `Access: Anyone`).
5. Replace the deployment URL placeholder in the poster page with the one Apps
   Script gives you.

`.clasp.json` is intentionally not committed: it names the live script project.

## Known limitations

- Apps Script quotas apply. A burst of simultaneous submissions hits the daily
  execution limit rather than degrading.
- Change detection is manual. Adding a village means editing `LOKASI` and
  `MFD_KODE` together; there is no automatic sync from an official region master.
- The poster QR encodes whatever URL is configured, so a redeploy requires
  regenerating it. The QR and the short link are deliberately separate so a dead
  shortener cannot break the scan path.
- No submission is rejected for duplicate content. The same resident can submit
  twice and both rows are kept, which is intentional for a walk-in service but
  would need dedupe in a different context.

## License

MIT, see [LICENSE](LICENSE).
