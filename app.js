// app.js — punto de entrada
import { DATA } from "./data.js";
import { renderMenu } from "./menu.js";
import { renderDetalle } from "./detail.js";

// Render menú
renderMenu(DATA);

// Soporte para cambiar hash manualmente (deep-link)
window.addEventListener("hashchange", () => {
  const h = (location.hash || "").replace(/^#/, "");
  if (!h.includes("/")) return;
  const [catId, storeId] = h.split("/");
  renderDetalle(DATA, catId, storeId);
});
