/* MAU self-service Zoho extension setup and bridge readiness check. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const overlay = $("zohoExtensionOverlay");
  const status = $("zohoExtensionStatus");
  const title = $("zohoExtensionHeadingText");
  const installButton = $("openZohoExtensionInstallBtn");
  const extension = window.MauExtensionVersion;
  const isEdge = /\bEdg\//.test(navigator.userAgent);
  const extensionsPage = isEdge ? "edge://extensions" : "chrome://extensions";
  let connection = { state: "checking", version: "", message: "Checking extension…" };
  let pendingCheck;

  function showStatus(result) {
    connection = result;
    const ready = result.state === "ready";
    const outdated = result.state === "outdated";
    if (status) {
      status.textContent = result.message;
      status.classList.toggle("is-ok", ready);
      status.classList.toggle("is-bad", !ready && result.state !== "checking");
    }
    if (installButton) {
      installButton.classList.toggle("connected", ready);
      installButton.textContent = ready ? "Extension ready" : outdated ? "Update extension" : "Install extension";
    }
    overlay?.classList.toggle("is-connected", ready);
    if (title) title.textContent = outdated ? "Extension update required" : "Set up Zoho autofill";
  }

  function probe() {
    return new Promise(resolve => {
      const requestId = `mau-ping-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const origin = location.origin;

      function finish(result) {
        window.removeEventListener("message", receive);
        window.clearTimeout(timer);
        resolve(result);
      }

      function receive(event) {
        const data = event.data;
        if (event.source !== window || event.origin !== origin || data?.type !== "zta:bridge-response" ||
            data.requestId !== requestId) return;

        const version = String(data.response?.version || "");
        if (!data.ok) return finish(unavailable());
        if (!extension.supports(version)) {
          return finish({ state: "outdated", version, message: extension.updateMessage(version) });
        }
        finish({ state: "ready", version, message: "Zoho autofill is ready." });
      }

      const timer = window.setTimeout(() => finish(unavailable()), 2500);
      window.addEventListener("message", receive);
      window.postMessage({ type: "zta:bridge-request", requestId, action: "pingMauZohoExtension", data: {} },
        origin === "null" ? "*" : origin);
    });
  }

  function unavailable() {
    return { state: "unavailable", version: "", message: extension.updateMessage("") };
  }

  function checkConnection() {
    if (!pendingCheck) {
      const attempt = extension ? probe().catch(unavailable) : Promise.resolve({
        state: "unavailable",
        version: "",
        message: "The extension version file is missing from MAU. Publish library/mau-extension-version.js and refresh."
      });
      pendingCheck = attempt.then(result => {
        showStatus(result);
        return result.state === "ready";
      }).finally(() => { pendingCheck = null; });
    }
    return pendingCheck;
  }

  function showGuide() {
    if (overlay?.hidden) {
      overlay.hidden = false;
      $("checkZohoExtensionBtn")?.focus();
    }
  }

  function open() {
    showGuide();
    void checkConnection();
  }

  async function requireReady() {
    if (await checkConnection()) return;
    showGuide();
    throw new Error(connection.message);
  }

  function close() { if (overlay) overlay.hidden = true; }

  const address = $("zohoBrowserExtensionAddress");
  if (address) address.textContent = extensionsPage;
  $("openZohoExtensionSettingsBtn")?.addEventListener("click", open);
  installButton?.addEventListener("click", open);
  $("checkZohoExtensionBtn")?.addEventListener("click", () => { window.location.reload(); });
  $("closeZohoExtensionGuide")?.addEventListener("click", close);
  $("closeZohoExtensionBottomBtn")?.addEventListener("click", close);
  overlay?.addEventListener("click", event => { if (event.target === overlay) close(); });
  document.addEventListener("keydown", event => { if (overlay && !overlay.hidden && event.key === "Escape") close(); });
  $("copyChromeExtensionsUrl")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(extensionsPage);
      $("copyChromeExtensionsUrl").textContent = "Copied";
    } catch (_) {
      prompt("Copy this address into your browser.", extensionsPage);
    }
  });

  window.MAUZohoExtensionGuide = {
    open, close, requireReady, check: checkConnection,
    get connected() { return connection.state === "ready"; },
    get version() { return connection.version; }
  };

  window.setTimeout(async () => {
    await checkConnection();
    if (connection.state === "outdated" && !document.hidden) showGuide();
  }, 900);
}());
