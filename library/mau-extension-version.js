/* The minimum version for extension-backed actions on MAU pages. */
(() => {
  "use strict";
  const required = "1.6.11";
  const minimum = required.split(".").map(Number);

  function supports(version) {
    if (typeof version !== "string" || !/^\d+(?:\.\d+){0,3}$/.test(version)) return false;
    const installed = version.split(".").map(Number);
    for (const [index, part] of minimum.entries()) {
      const difference = (installed[index] ?? 0) - part;
      if (difference) return difference > 0;
    }
    return true;
  }

  window.MauExtensionVersion = Object.freeze({
    required,
    supports,
    updateMessage: version => version
      ? `Update MAU Zoho Extension from v${version} to v${required} or later to continue.`
      : `Install MAU Zoho Extension v${required}, then refresh this page.`
  });
})();
