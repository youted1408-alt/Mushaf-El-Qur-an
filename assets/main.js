/**
 * Mushaf — Free4Talk External App Entry Point
 * Vanilla ES6+ application bootstrap. Zero frontend frameworks.
 */

import { MushafApp } from "./app.js";

function bootstrap() {
  const app = new MushafApp();
  window.__MUSHAF_APP__ = app;
  app.init();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
