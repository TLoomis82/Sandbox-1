import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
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

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
