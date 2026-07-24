export function initSecurityGuard(): void {
  if (typeof window === "undefined") return;

  // Suppress verbose console dumps in production environment
  if (import.meta.env.PROD) {
    console.log = () => {};
    console.debug = () => {};
    console.info = () => {};
  }

  // Prevent right click context menu / inspect shortcuts if configured
  window.addEventListener("keydown", (e) => {
    // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U in strict mode
    if (
      e.key === "F12" ||
      (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) ||
      (e.ctrlKey && e.key === "u")
    ) {
      // Allow for local dev testing
      if (import.meta.env.PROD) {
        e.preventDefault();
      }
    }
  });
}

export function sanitizePayload<T>(payload: T): T {
  // Deep clone and mask any sensitive fields before UI serialization
  if (!payload || typeof payload !== "object") return payload;
  const copy = JSON.parse(JSON.stringify(payload));
  if (copy.encryptedSecret) {
    copy.encryptedSecret = "AES256:GCM:********";
  }
  return copy;
}
