# WebBrain store releases

Use Node.js 22+ and Git from the repository root. Run the existing version bump and release checks first. Commit the new version and its source before submitting. These commands use a snapshot of HEAD, leave tracked dist ZIPs alone and remove temporary archives on exit.

| Store | Local check | Upload only | Upload and submit for review |
| --- | --- | --- | --- |
| Firefox | `npm run store:firefox` | `npm run store:firefox -- --upload` | `npm run store:firefox -- --publish` |
| Edge | `npm run store:edge` | `npm run store:edge -- --upload` | `npm run store:edge -- --publish` |
| Chrome | `npm run store:chrome` | `npm run store:chrome -- --upload` | `npm run store:chrome -- --publish` |

Local checks are offline. Each remote invocation creates a fresh upload. Use one remote command per release. On Chrome and Edge, uploading replaces the package in the store draft. Publishing submits the entire draft, **including existing metadata edits**. Check any pending edits in the dashboard first. The script sends no localized listing fields. Submission success does not guarantee store approval. If a connection fails or polling times out, check the developer dashboard before retrying.

## Credentials

Set only the variables for the selected store. A process environment variable takes precedence over the root `.env` file. Missing values are requested with echo disabled on a terminal. Noninteractive jobs fail if a required value is missing. Use masked CI secrets. Never put keys in command arguments, package files, commits or logs. The root `.env` is ignored by Git.

```dotenv
AMO_JWT_ISSUER=
AMO_JWT_SECRET=

EDGE_PRODUCT_ID=
EDGE_CLIENT_ID=
EDGE_API_KEY=

CHROME_PUBLISHER_ID=
CHROME_CLIENT_ID=
CHROME_CLIENT_SECRET=
CHROME_REFRESH_TOKEN=
```

### Firefox

Get the issuer and secret in [Developer Hub](https://addons.mozilla.org/en-US/developers/addon/api/key/). The script generates a short-lived JWT per request, checks WebBrain's ID and published version, uploads to the listed channel and waits for [AMO validation](https://mozilla.github.io/addons-server/topics/api/addons.html#upload-detail). Upload alone stops after validation. Submission creates a version with the Firefox package and a matching source archive containing src/firefox, src/newtab and dist/corresponding-source. See [new tab build instructions](../src/newtab/README.md) and the runtime README in the source archive. AMO inherits the previous license.

### Edge

Use the [Microsoft Edge Add-ons Update API v1.1](https://learn.microsoft.com/en-us/microsoft-edge/extensions/update/api/using-addons-api) credentials and WebBrain's Partner Center **Product ID**. The public extension ID is a different identifier. Check the current version and draft in Partner Center before running. The script uploads the Chromium package and checks the status of each operation. Edit localized descriptions in Partner Center.

### Chrome

Use the [Chrome Web Store API v2 OAuth instructions](https://developer.chrome.com/docs/webstore/using-api) with the chromewebstore write scope. Use the publisher ID from the dashboard for WebBrain item `ljhijonmfahplgbbacgcfnaihbjljhhb`. The script exchanges a refresh token, checks current status, uploads and waits for completion. Publishing requests normal review and stops on warnings.

Run `npm run test:store-release` for offline protocol tests.
