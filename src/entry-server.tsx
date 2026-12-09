import { renderToString } from "react-dom/server";
import App from "./App";

export { ALL_PAGES } from "../share-pages";

/** Build-time only (scripts/prerender.mjs): the app's HTML for whatever address `location` holds. */
export const render = () => renderToString(<App />);
