import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App";
import "./styles.css";
import "./books.css";
import "./side.css";

// Mark the page while it is pinch-zoomed, so heavy pages can hold still (see books.css).
const vv = window.visualViewport;
if (vv) {
  const mark = () => document.documentElement.toggleAttribute("data-zoomed", vv.scale > 1.02);
  vv.addEventListener("resize", mark);
  mark();
}

// The build leaves each page's content in #root for search engines (scripts/prerender.mjs),
// not displayed once scripts run (index.html), so the app's own entrance plays once. The app takes over here.
const root = document.getElementById("root")!;
flushSync(() =>
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
root.removeAttribute("data-prerendered");
