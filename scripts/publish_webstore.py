#!/usr/bin/env python3
"""Upload a release ZIP to the Chrome Web Store and submit it for review.

Uses the Chrome Web Store API v2 with a Google service account. Needs only the
Python standard library and the openssl command. Settings come from the
environment: CWS_PUBLISHER_ID, CWS_EXTENSION_ID and CWS_SERVICE_ACCOUNT_KEY (the
service account's JSON key). See docs/CHROME_WEB_STORE.md.
"""

import argparse
import base64
import json
import os
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://chromewebstore.googleapis.com"
TOKEN_URL = "https://oauth2.googleapis.com/token"
SCOPE = "https://www.googleapis.com/auth/chromewebstore"
UPLOAD_CHECKS = 30
UPLOAD_CHECK_SECONDS = 10


def request(method, url, token=None, data=None, content_type=None):
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=300) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")
        raise SystemExit(f"{method} {url} failed (HTTP {error.code}):\n{detail}") from None
    except urllib.error.URLError as error:
        raise SystemExit(f"{method} {url} failed: {error.reason}") from None


def b64url(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=")


def sign(private_key, message):
    # openssl reads the key from a file only its owner can open.
    fd, path = tempfile.mkstemp()
    try:
        with os.fdopen(fd, "w") as file:
            file.write(private_key)
        result = subprocess.run(
            ["openssl", "dgst", "-sha256", "-sign", path],
            input=message, capture_output=True, check=False,
        )
    finally:
        os.unlink(path)
    if result.returncode:
        raise SystemExit("openssl could not sign with the private key in CWS_SERVICE_ACCOUNT_KEY")
    return result.stdout


def access_token(raw_key):
    try:
        key = json.loads(raw_key)
        email, private_key = key["client_email"], key["private_key"]
    except (ValueError, KeyError, TypeError):
        raise SystemExit("CWS_SERVICE_ACCOUNT_KEY is not a service account JSON key") from None
    now = int(time.time())
    claims = {"iss": email, "scope": SCOPE, "aud": TOKEN_URL, "iat": now, "exp": now + 3600}
    header = {"alg": "RS256", "typ": "JWT"}
    message = b".".join(b64url(json.dumps(part).encode()) for part in (header, claims))
    assertion = message + b"." + b64url(sign(private_key, message))
    body = urllib.parse.urlencode({
        "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
        "assertion": assertion.decode(),
    }).encode()
    return request("POST", TOKEN_URL, data=body,
                   content_type="application/x-www-form-urlencoded")["access_token"]


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("zip", type=Path, help="extension ZIP to upload")
    parser.add_argument("--upload-only", action="store_true",
                        help="upload as a draft without submitting it for review")
    args = parser.parse_args()

    names = ("CWS_PUBLISHER_ID", "CWS_EXTENSION_ID", "CWS_SERVICE_ACCOUNT_KEY")
    missing = [name for name in names if not os.environ.get(name, "").strip()]
    if missing:
        raise SystemExit(f"Missing environment variables: {', '.join(missing)}")
    if not args.zip.is_file():
        raise SystemExit(f"No such file: {args.zip}")
    publisher, extension, raw_key = (os.environ[name].strip() for name in names)
    item = f"publishers/{urllib.parse.quote(publisher, safe='')}/items/{urllib.parse.quote(extension, safe='')}"

    token = access_token(raw_key)
    result = request("POST", f"{API}/upload/v2/{item}:upload", token,
                     args.zip.read_bytes(), "application/zip")
    state = result.get("uploadState")
    for _ in range(UPLOAD_CHECKS):
        if state != "IN_PROGRESS":
            break
        time.sleep(UPLOAD_CHECK_SECONDS)
        state = request("GET", f"{API}/v2/{item}:fetchStatus", token).get("lastAsyncUploadState")
    if state != "SUCCEEDED":
        raise SystemExit(f"Upload did not succeed (state: {state}). Check the Developer Dashboard.")
    print(f"Uploaded {args.zip.name}")
    if args.upload_only:
        return

    result = request("POST", f"{API}/v2/{item}:publish", token, b"{}", "application/json")
    state = result.get("state")
    for warning in result.get("warningInfo", {}).get("warnings", []):
        print(f"Warning: {warning.get('description') or warning.get('reason')}")
    if state in ("REJECTED", "CANCELLED"):
        raise SystemExit(f"Submission failed (state: {state}). Check the Developer Dashboard.")
    print(f"Submitted for review (state: {state})")


if __name__ == "__main__":
    main()
