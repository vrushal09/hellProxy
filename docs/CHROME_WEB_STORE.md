# Publish hellProxy on the Chrome Web Store

You publish the first version by hand. After that, pushing a version tag sends
each new version to the store, and Chrome updates your users by itself.

```
you push a tag  ->  GitHub builds the ZIP  ->  store review  ->  Chrome updates users
```

Checked against Google's documentation on 28 December 2026.

## 1. Before you pay or submit

**The store may reject hellProxy.** The policies don't mention CAPTCHAs by name,
but they forbid [helping with unauthorized access to websites and interfering
with the infrastructure of Google or any third party][prohibited]. A reviewer can
read a CAPTCHA solver, especially one for Google's own reCAPTCHA, as either.
Private and unlisted items go through the same review. Repeated or severe
violations can get the developer account suspended.

- Describe exactly what the extension does. Hiding it is a worse violation.
- Use a separate Google account for publishing. Google recommends this, and you
  can't change the account's email later.
- If the store says no, GitHub Releases still works, but without auto-update.

**Fix these first.** They are in the current package:

| Problem | What to do |
| --- | --- |
| The reCAPTCHA solver and 4×4 model come from the Raptor extension | They are MIT licensed. Keep the notice in `THIRD_PARTY_NOTICES.md`, and say so if a reviewer asks. The store bans copying other developers' work |
| `models/*.ort` and `dist/` are unused, and the `.ort` weights may be GPL-3.0 | Delete them. This also makes the ZIP smaller |
| hCaptcha models are downloaded from GitHub at runtime | Remote files [must not contain logic][mv3]. Explain that they are model data run by the bundled runtime, or bundle the ones you need |
| `web_accessible_resources` is open to `<all_urls>` | Limit it to the CAPTCHA sites the extension runs on |
| The popup shows the CAPTCHA providers' logos | Check each owner's brand rules. Don't suggest they endorse hellProxy |

See [`extension/THIRD_PARTY_NOTICES.md`](../extension/THIRD_PARTY_NOTICES.md) for
where each part came from.

## 2. Create the developer account

1. Turn on [2-Step Verification](https://myaccount.google.com/security) for the
   publishing account. The store requires it.
2. Open the [Developer Dashboard][dashboard], accept the agreement and pay the
   one-time registration fee. The page shows the current price.
3. On the **Account** page, set the publisher name and verify the contact email.

## 3. Prepare the listing

| Item | Size | Needed? |
| --- | --- | --- |
| Store icon | 128×128 PNG: [`brand/icons/icon-128.png`](../brand/icons/icon-128.png) | Yes |
| Screenshot, 1 to 5 | 1280×800 or 640×400 | Yes |
| Small promo tile | 440×280 | Recommended |
| Marquee tile | 1400×560 | Optional |

A good screenshot is the popup open next to a CAPTCHA on a test page of your own.

You also need a **privacy policy at a public URL**, such as a page in this
repository. Check that this draft is still true before you publish it:

> hellProxy reads CAPTCHA challenges on supported pages to answer them. The
> images are processed on your device and are not sent to us or anyone else.
> hellProxy has no server, analytics or tracking. For hCaptcha, it downloads
> model files from GitHub, so GitHub sees your IP address and which model was
> requested. Settings are stored in your browser and are removed when you
> uninstall the extension. Contact: *your contact email*.

## 4. Publish the first version

The API can't create a new item, so do this once by hand.

1. Download the ZIP from the [latest release][releases]. After making the fixes
   in step 1, release a new version first and use that ZIP.
2. In the [dashboard][dashboard], choose **Add new item** and upload the ZIP.
3. **Store Listing:** add the description, category, language and images.
4. **Privacy:** fill in the single purpose, permissions, data use and policy URL.
   Use the text below, and edit it if the extension changes.
5. **Distribution:** start with **Private** (trusted testers only). Switch to
   **Unlisted** (anyone with the link) or **Public** later.
6. **Test instructions:** tell the reviewer which page to open and what they
   should see.
7. Choose **Submit for Review**. Most reviews take a few days, some a few weeks.

**Single purpose**

> Detects supported CAPTCHA challenges on pages the user visits, answers them on
> the user's device and shows the status in a popup.

**Permission reasons**

| Permission | Reason |
| --- | --- |
| `storage` | Saves the solver's settings in the browser |
| `declarativeNetRequest` | Adds `hl=en-US` to reCAPTCHA frames so the prompt language matches the bundled models |
| reCAPTCHA, hCaptcha and Cloudflare sites | Finds and answers the challenge inside its own frame |
| `oocl.com`, `cargosmart.com` | Solves the rotation puzzle on these sites |
| `github.com` and its download hosts | Downloads the hCaptcha model for the current prompt |

**Remote code:** all code is in the package. Only model files are downloaded.

**Data use:** the extension reads CAPTCHA images and prompts from the page, which
is website content. Disclose it even though it stays on the device.

## 5. Set up automatic uploads

The **Build extension release** workflow already contains the store step. It stays
off until you add the settings below, so releases work normally until then.

**Create the key**

1. In the [Google Cloud Console][cloud], create a project, search for **Chrome Web
   Store API** and enable it.
2. Create a [service account][accounts]. It needs no roles.
3. Open it, go to **Keys > Add key > Create new key**, choose **JSON** and save
   the file outside this repository.
4. In the Developer Dashboard, open **Account** and add the service account's
   email address. A publisher can have only one.

**Add it to GitHub**

Your publisher ID is in the dashboard under **Publisher > Settings**. The
extension ID is the 32-letter ID on the item's **Package** tab. Replace the
capitals and run:

```powershell
gh variable set CWS_PUBLISHER_ID --body "PUBLISHER_ID"
```

```powershell
Get-Content -Raw "C:\path\to\key.json" | gh secret set CWS_SERVICE_ACCOUNT_KEY
```

```powershell
gh variable set CWS_EXTENSION_ID --body "EXTENSION_ID"
```

Set `CWS_EXTENSION_ID` last, because it switches the store step on. Then delete
the key file from your PC. Anyone with that key can publish updates to your users;
if it leaks, delete it in Google Cloud and create a new one.

## 6. Release an update

1. Raise `version` in `extension/manifest.json`, for example to `0.3.0`, and merge
   it into `main` by pull request. The store needs a higher number every time.
2. Tag the merged commit:

```powershell
git switch main
```

```powershell
git pull
```

```powershell
git tag v0.3.0
```

```powershell
git push origin v0.3.0
```

The workflow publishes the GitHub release, uploads the same ZIP to the store and
submits it for review. A green run means **submitted**, not approved. The new
version goes live when the review passes.

To stop automatic uploads:

```powershell
gh variable delete CWS_EXTENSION_ID
```

## 7. How users get updates

There is nothing to build into the extension. Chrome checks the store on startup
and every few hours, and installs an update once the extension is idle.

- **Test it now:** open `chrome://extensions`, turn on **Developer mode** and
  choose **Update**.
- **Only store installs update themselves.** People who loaded the ZIP must
  install from the store once, then remove the old copy so two don't run together.
- **New permissions can pause an update.** If a version needs a new permission
  warning, Chrome disables the extension until the user accepts it.

## If something goes wrong

| Message or problem | What to do |
| --- | --- |
| `Missing environment variables` | Add the missing variable or secret from step 5 |
| `HTTP 401` or `403` | Check that the API is enabled, the service account is added in the dashboard and the publisher ID is right |
| `HTTP 400` on upload | Usually the version isn't higher than the last one. The message gives the reason |
| Upload fails while a version is in review | Wait for the review, or cancel it in the dashboard |
| Publishing fails after you change visibility | Publish once by hand with the new visibility, then use the workflow again |
| The store step was skipped | `CWS_EXTENSION_ID` isn't set, or the run wasn't started by a version tag |
| Rejected | The email names the policy. Fix it and raise the version, or use **Appeal** on the item's page |

To retry after fixing a setting, choose **Re-run failed jobs** on the workflow run.

## Google's documentation

[Publish](https://developer.chrome.com/docs/webstore/publish) ·
[Policies](https://developer.chrome.com/docs/webstore/program-policies/policies) ·
[Privacy tab](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) ·
[Images](https://developer.chrome.com/docs/webstore/images) ·
[API](https://developer.chrome.com/docs/webstore/using-api) ·
[Service accounts](https://developer.chrome.com/docs/webstore/service-accounts) ·
[Updates](https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle)

[prohibited]: https://developer.chrome.com/docs/webstore/program-policies/malicious-and-prohibited
[mv3]: https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements
[dashboard]: https://chrome.google.com/webstore/devconsole
[releases]: https://github.com/vrushal09/hellProxy-captcha-solver/releases/latest
[cloud]: https://console.cloud.google.com/
[accounts]: https://console.cloud.google.com/iam-admin/serviceaccounts
