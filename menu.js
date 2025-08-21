import { renderDetalle } from "./detail.js";

/* =======================
   Utils (locales a menú)
======================= */
function pctOff(precio, oferta) {
  if (!precio || precio <= 0 || oferta >= precio) return 0;
  return Math.round((1 - oferta / precio) * 100);
}
function bestDiscountForStore(tienda) {
  if (!tienda?.productos?.length) return 0;
  return Math.max(...tienda.productos.map(p => pctOff(p.precio, p.descuento)));
}
function featuredCount(cat) {
  let n = 0;
  for (const t of cat.tiendas || []) {
    n += (t.productos || []).filter(p => p.destacado).length;
  }
  return n;
}
function sortCategoriesEnh(dataCats) {
  // 1) más destacados  2) más tiendas  3) alfabético
  return [...dataCats].sort((a, b) => {
    const fa = featuredCount(a), fb = featuredCount(b);
    if (fb !== fa) return fb - fa;
    if ((b.tiendas?.length || 0) !== (a.tiendas?.length || 0)) {
      return (b.tiendas?.length || 0) - (a.tiendas?.length || 0);
    }
    return a.nombre.localeCompare(b.nombre, "es");
  });
}
function sortStoresByDiscount(stores) {
  // 1) mejor descuento  2) alfabético
  return [...stores].sort((a, b) => {
    const db = bestDiscountForStore(b), da = bestDiscountForStore(a);
    if (db !== da) return db - da;
    return a.nombre.localeCompare(b.nombre, "es");
  });
}
function sortStoresAlpha(stores) {
  return [...stores].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}
function initials(txt) {
  return (txt || "LO").trim().slice(0, 3).toUpperCase();
}
function iconFlags(t) {
  const icons = [];
  if (t?.flags?.entregaDomicilio) icons.push("🛵");
  if (t?.flags?.aceptaTarjeta)    icons.push("💳");
  if (t?.flags?.estacionamiento)  icons.push("🅿️");
  return icons.join(" ");
}

/* Persistencia y deep-link */
const LS_KEY = "up:last";
function saveLast(catId, storeId) {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ catId, storeId })); } catch {}
}
function readLast() {
  try {
    const h = (location.hash || "").replace(/^#/, "");
    if (h && h.includes("/")) {
      const [catId, storeId] = h.split("/");
      return { catId, storeId };
    }
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

/* Accesibilidad/posicionamiento */
function adjustSubmenuPosition(sub) {
  const rect = sub.getBoundingClientRect();
  const vw = window.innerWidth;
  if (rect.right > vw - 8) {
    sub.style.left = "auto";
    sub.style.right = "0";
  } else {
    sub.style.left = "0";
    sub.style.right = "auto";
  }
}
function focusFirstItem(sub) {
  const first = sub.querySelector('a[role="menuitem"]');
  if (first) first.focus();
}
function prevNextEls(list, current, dir = 1) {
  const arr = Array.from(list);
  const i = arr.indexOf(current);
  const j = (i + dir + arr.length) % arr.length;
  return arr[j];
}

/* ======= Estado de búsqueda y filtros ======= */
let _DATA = null;
let _query = "";

const DEFAULT_FILTERS = {
  minOff: 0,            // % mínimo de descuento
  entrega: false,       // servicios
  tarjeta: false,
  parking: false,
  priceMax: 0,          // 0 = sin límite (precio con descuento)
  sort: "discount"      // 'discount' | 'alpha'
};
let _filters = { ...DEFAULT_FILTERS };

const FILTERS_KEY = "up:filters";
function loadFilters() {
  try {
    const raw = localStorage.getItem(FILTERS_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    _filters = { ...DEFAULT_FILTERS, ...saved };
  } catch {}
}
function saveFilters() {
  try { localStorage.setItem(FILTERS_KEY, JSON.stringify(_filters)); } catch {}
}

function filterData(DATA) {
  const q = (_query || "").toLowerCase();
  return DATA.categorias
    .map(cat => {
      const tiendas = (cat.tiendas || [])
        .filter(t => !t.oculto)
        .filter(t => {
          // texto (tienda / producto / tag)
          const matchesText = !q ||
            t.nombre.toLowerCase().includes(q) ||
            t.productos?.some(p =>
              p.nombre.toLowerCase().includes(q) ||
              (p.tags || []).some(tag => tag.toLowerCase().includes(q))
            );

          // % descuento mínimo (mejor de la tienda)
          const bestOff = bestDiscountForStore(t);
          const matchesOff = bestOff >= _filters.minOff;

          // servicios/flags
          const matchesFlags =
            (!_filters.entrega || t?.flags?.entregaDomicilio) &&
            (!_filters.tarjeta || t?.flags?.aceptaTarjeta) &&
            (!_filters.parking || t?.flags?.estacionamiento);

          // tope de precio (con descuento)
          const matchesPrice = (_filters.priceMax === 0) ||
            (t.productos?.some(p => p.descuento <= _filters.priceMax));

          return matchesText && matchesOff && matchesFlags && matchesPrice;
        });
      return tiendas.length ? { ...cat, tiendas } : null;
    })
    .filter(Boolean);
}

/* =======================
   API pública
======================= */
export function closeAllMenus(){
  document.querySelectorAll(".menu > li").forEach(li => {
    li.classList.remove("open");
    const b = li.querySelector("button");
    if (b) b.setAttribute("aria-expanded","false");
  });
}

/**
 * Renderiza el menú con:
 * - Búsqueda y mini menú de FILTROS (descuento, servicios, precio, orden)
 * - Categorías ordenadas por impacto
 * - Submenús con logo/initials, descuento y flags
 * - Accesible por teclado (Enter/Espacio/Flechas/Escape)
 * - Deep-link y “última tienda”, pero TODO inicia colapsado
 */
export function renderMenu(DATA){
  _DATA = DATA;
  loadFilters();

  const nav = document.querySelector("nav");
  const menu = document.getElementById("menuCategorias");
  if (!nav || !menu) return;

  injectSearch(nav);
  buildMenu();

  const last = readLast();
  if (last) {
    const { catId, storeId } = last;
    renderDetalle(DATA, catId, storeId);
    closeAllMenus();
  }

  document.addEventListener("click", (e)=>{
    if (!nav.contains(e.target)) {
      closeAllMenus();
      const pop = nav.querySelector(".filters-popover");
      if (pop) pop.classList.remove("open");
      const btn = nav.querySelector(".filter-toggle");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllMenus();
      const pop = nav.querySelector(".filters-popover");
      if (pop) pop.classList.remove("open");
      const btn = nav.querySelector(".filter-toggle");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  });
}

/* =======================
   Construcción de menú
======================= */
function buildMenu(){
  const menu = document.getElementById("menuCategorias");
  if (!menu) return;
  menu.innerHTML = "";
  menu.setAttribute("role", "menubar");

  const filtered = filterData(_DATA);
  const cats = sortCategoriesEnh(filtered);

  for (const cat of cats){
    const li = document.createElement("li");
    li.setAttribute("role", "none");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "menuitem");
    btn.setAttribute("aria-expanded", "false");
    btn.dataset.cat = cat.id;

    const totalTiendas = cat.tiendas?.length || 0;
    btn.innerHTML = `
      <span>${cat.nombre}</span>
      <span class="pill">${totalTiendas} tiendas</span>
      <span class="caret">▾</span>
    `;

    const sub = document.createElement("div");
    sub.className = "submenu";
    sub.setAttribute("role", "menu");
    sub.id = `submenu-${cat.id}`;
    btn.setAttribute("aria-controls", sub.id);

    // Orden de tiendas según filtro
    const storesSorted =
      _filters.sort === "alpha"
        ? sortStoresAlpha(cat.tiendas || [])
        : sortStoresByDiscount(cat.tiendas || []);

    for (const tienda of storesSorted){
      const a = document.createElement("a");
      a.href = "#";
      a.setAttribute("role", "menuitem");
      a.dataset.storeId = tienda.id;
      a.dataset.catId = cat.id;

      const d = bestDiscountForStore(tienda);
      const flags = iconFlags(tienda);
      const logo = tienda.logoUrl
        ? `<span style="width:26px;height:26px;border-radius:8px;border:1px solid var(--border);display:grid;place-items:center;overflow:hidden;">
             <img src="${tienda.logoUrl}" alt="" style="width:100%;height:100%;object-fit:cover;"/>
           </span>`
        : `<span style="width:26px;height:26px;border-radius:8px;background:rgba(0,0,0,.04);border:1px solid var(--border);display:grid;place-items:center;font-size:.8rem;">${initials(tienda.logoTexto)}</span>`;

      a.innerHTML = `
        ${logo}
        <span>${tienda.nombre}</span>
        <span style="margin-left:auto;display:inline-flex;gap:8px;align-items:center;">
          ${flags ? `<span style="opacity:.85">${flags}</span>` : ""}
          ${d > 0 ? `<span style="font-size:.75rem;font-weight:800;color:#111;background:var(--primary);border:1px solid rgba(0,0,0,.25);border-radius:999px;padding:2px 8px;">-${d}%</span>` : ""}
        </span>
      `;

      a.addEventListener("click", (e)=>{
        e.preventDefault();
        renderDetalle(_DATA, cat.id, tienda.id);
        saveLast(cat.id, tienda.id);
        location.hash = `#${cat.id}/${tienda.id}`;
        closeAllMenus();
      });

      // Navegación por teclado dentro del submenú
      a.addEventListener("keydown", (e) => {
        const items = sub.querySelectorAll('a[role="menuitem"]');
        if (e.key === "ArrowDown") {
          e.preventDefault();
          prevNextEls(items, e.currentTarget, +1)?.focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          prevNextEls(items, e.currentTarget, -1)?.focus();
        } else if (e.key === "Escape") {
          e.preventDefault();
          const ownerBtn = sub.previousElementSibling?.tagName === "BUTTON" ? sub.previousElementSibling : sub.parentElement.querySelector("button");
          sub.parentElement.classList.remove("open");
          ownerBtn?.setAttribute("aria-expanded","false");
          ownerBtn?.focus();
        }
      });

      sub.appendChild(a);
    }

    // Toggle del submenú por click
    btn.addEventListener("click", (ev)=>{
      ev.stopPropagation();
      const isOpen = li.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      // cerrar otros
      document.querySelectorAll(".menu > li").forEach(otro=>{
        if (otro !== li){
          otro.classList.remove("open");
          const b = otro.querySelector("button");
          if (b) b.setAttribute("aria-expanded","false");
        }
      });
      if (isOpen) adjustSubmenuPosition(sub);
    });

    // Teclado en botón de categoría
    btn.addEventListener("keydown", (e) => {
      const buttons = document.querySelectorAll(".menu > li > button");
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        btn.click();
        if (li.classList.contains("open")) focusFirstItem(sub);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        prevNextEls(buttons, btn, +1)?.focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevNextEls(buttons, btn, -1)?.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!li.classList.contains("open")) btn.click();
        focusFirstItem(sub);
      } else if (e.key === "Escape") {
        e.preventDefault(); closeAllMenus();
      }
    });

    li.appendChild(btn);
    li.appendChild(sub);
    menu.appendChild(li);
  }
}

/* =======================
   Búsqueda + Filtros (popover)
======================= */
function injectSearch(nav){
  // Evita duplicar si ya existe
  if (nav.querySelector(".menu-search")) return;

  const wrap = document.createElement("div");
  wrap.className = "menu-search";

  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = "Buscar tienda, producto o tag…";
  input.setAttribute("aria-label", "Buscar tiendas o productos");

  const filterBtn = document.createElement("button");
  filterBtn.type = "button";
  filterBtn.className = "filter-toggle";
  filterBtn.setAttribute("aria-expanded", "false");
  filterBtn.innerHTML = "Filtros ▾";

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.textContent = "Limpiar";

  // Popover
  const pop = document.createElement("div");
  pop.className = "filters-popover";
  pop.innerHTML = `
    <form class="filters-form" action="javascript:void(0);">
      <div class="filters-grid">
        <div class="f-group">
          <label for="fMinOff">Mín. descuento</label>
          <select id="fMinOff">
            <option value="0">0%</option>
            <option value="10">10%</option>
            <option value="20">20%</option>
            <option value="30">30%</option>
            <option value="40">40%</option>
            <option value="50">50%</option>
          </select>
        </div>

        <div class="f-group">
          <label for="fPriceMax">Precio máx. (con descuento)</label>
          <input id="fPriceMax" type="number" min="0" step="1" placeholder="Ej. 300" inputmode="numeric" />
          <small class="muted">0 = sin límite</small>
        </div>

        <div class="f-group f-services">
          <span class="f-label">Servicios</span>
          <label><input id="fEntrega" type="checkbox"> Entrega a domicilio</label>
          <label><input id="fTarjeta" type="checkbox"> Acepta tarjeta</label>
          <label><input id="fParking" type="checkbox"> Estacionamiento</label>
        </div>

        <div class="f-group">
          <label for="fSort">Ordenar por</label>
          <select id="fSort">
            <option value="discount">Mejor descuento</option>
            <option value="alpha">A–Z</option>
          </select>
        </div>
      </div>

      <div class="filters-actions">
        <button type="reset" class="btn-secondary">Restablecer</button>
        <button type="submit" class="btn-primary">Aplicar</button>
      </div>
    </form>
  `;

  // Colocar UI
  wrap.appendChild(input);
  wrap.appendChild(filterBtn);
  wrap.appendChild(clearBtn);
  wrap.appendChild(pop);

  // Insertar antes del <ul id="menuCategorias">
  const menu = document.getElementById("menuCategorias");
  nav.insertBefore(wrap, menu);

  // === Sincronizar valores iniciales ===
  function syncUI() {
    pop.querySelector("#fMinOff").value = String(_filters.minOff);
    pop.querySelector("#fPriceMax").value = String(_filters.priceMax || 0);
    pop.querySelector("#fEntrega").checked = !!_filters.entrega;
    pop.querySelector("#fTarjeta").checked = !!_filters.tarjeta;
    pop.querySelector("#fParking").checked = !!_filters.parking;
    pop.querySelector("#fSort").value = _filters.sort;
  }
  syncUI();

  // === Abrir/cerrar popover ===
  filterBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = pop.classList.toggle("open");
    filterBtn.setAttribute("aria-expanded", String(isOpen));
  });

  // === Buscar ===
  input.addEventListener("input", () => {
    _query = input.value.trim();
    buildMenu();
  });

  // === Limpiar búsqueda rápida ===
  clearBtn.addEventListener("click", () => {
    input.value = "";
    _query = "";
    buildMenu();
    input.focus();
  });

  // === Cambios de filtros (en vivo) ===
  function readFiltersFromUI() {
    const minOff = parseInt(pop.querySelector("#fMinOff").value, 10) || 0;
    const priceMax = Math.max(0, parseInt(pop.querySelector("#fPriceMax").value, 10) || 0);
    const entrega = !!pop.querySelector("#fEntrega").checked;
    const tarjeta = !!pop.querySelector("#fTarjeta").checked;
    const parking = !!pop.querySelector("#fParking").checked;
    const sort = pop.querySelector("#fSort").value === "alpha" ? "alpha" : "discount";
    _filters = { minOff, priceMax, entrega, tarjeta, parking, sort };
  }

  pop.querySelector(".filters-form").addEventListener("change", () => {
    readFiltersFromUI();
    saveFilters();
    buildMenu();
  });

  // === Aplicar (evita que el form recargue) ===
  pop.querySelector(".filters-form").addEventListener("submit", (e) => {
    e.preventDefault();
    readFiltersFromUI();
    saveFilters();
    buildMenu();
    pop.classList.remove("open");
    filterBtn.setAttribute("aria-expanded", "false");
  });

  // === Restablecer ===
  pop.querySelector(".filters-form").addEventListener("reset", (e) => {
    e.preventDefault();
    _filters = { ...DEFAULT_FILTERS };
    saveFilters();
    syncUI();
    buildMenu();
  });
}
