/*
 * MAIN-world bridge for the OOCL/CargoSmart widget.
 * Observes verification POST responses without modifying requests or tokens.
 */
(() => {
  if (window.__hellproxyOoclBridge) return;
  window.__hellproxyOoclBridge = true;

  const CHECK_RE = /\/check[^/]*$/i;

  function report(url, status, body) {
    try {
      window.postMessage(
        {
          source: "hellproxy-oocl",
          kind: "check-response",
          url,
          status,
          body,
        },
        "*"
      );
    } catch {
      // ignore
    }
  }

  function pathMatches(url) {
    try {
      const path = new URL(url, location.href).pathname;
      return CHECK_RE.test(path) ? path : null;
    } catch {
      return null;
    }
  }

  const originalFetch = window.fetch;
  if (typeof originalFetch === "function") {
    window.fetch = function hellproxyFetch(...args) {
      const responsePromise = originalFetch.apply(this, args);
      try {
        const input = args[0];
        const rawUrl =
          typeof input === "string" ? input : input && typeof input.url === "string" ? input.url : "";
        const path = pathMatches(rawUrl);
        if (path) {
          responsePromise
            .then((response) => {
              if (!response || typeof response.clone !== "function") return;
              response
                .clone()
                .text()
                .then((text) => {
                  let body = text;
                  try {
                    body = JSON.parse(text);
                  } catch {
                    // keep text
                  }
                  report(path, response.status, body);
                })
                .catch(() => undefined);
            })
            .catch(() => undefined);
        }
      } catch {
        // never interfere with the page fetch
      }
      return responsePromise;
    };
  }

  const XHR = window.XMLHttpRequest;
  if (XHR && XHR.prototype) {
    const originalOpen = XHR.prototype.open;
    const originalSend = XHR.prototype.send;
    XHR.prototype.open = function hellproxyOpen(method, url, ...rest) {
      this.__hellproxyOoclUrl = typeof url === "string" ? url : String(url || "");
      return originalOpen.call(this, method, url, ...rest);
    };
    XHR.prototype.send = function hellproxySend(...args) {
      try {
        this.addEventListener("loadend", function hellproxyXhrDone() {
          const path = pathMatches(this.responseURL || this.__hellproxyOoclUrl || "");
          if (!path) return;
          let body = "";
          try {
            body = this.responseType && this.responseType !== "text" ? "" : this.responseText;
            if (typeof body === "string" && body) {
              try {
                body = JSON.parse(body);
              } catch {
                // keep text
              }
            }
          } catch {
            // ignore
          }
          report(path, this.status, body);
        });
      } catch {
        // ignore
      }
      return originalSend.apply(this, args);
    };
  }
})();
