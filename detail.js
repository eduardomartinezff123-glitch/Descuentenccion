// detail.js — horarios desplegables SIEMPRE plegados al cargar

/* ========= Formateos básicos ========= */
export const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency", currency: "MXN", maximumFractionDigits: 0
});

export function descuentoPct(precio, oferta){
  if (!precio || precio <= 0 || oferta >= precio) return 0;
  return Math.round((1 - oferta / precio) * 100);
}

export function linkMaps(direccion){
  const q = encodeURIComponent(direccion || "");
  return `https://www.google.com/maps?q=${q}`;
}

export function findStore(DATA, catId, storeId){
  const cat = DATA.categorias.find(c => c.id === catId);
  if (!cat) return null;
  const tienda = cat.tiendas.find(t => t.id === storeId && !t.oculto);
  return tienda ? { cat, tienda } : null;
}

/* ========= Helpers de UI / contenido ========= */
function sanitizePhoneToWa(phoneRaw) {
  if (!phoneRaw) return null;
  const digits = phoneRaw.replace(/[^\d]/g, "");
  return digits.startsWith("52") ? digits : `52${digits}`; // +52 MX por defecto
}

function waLink(tienda) {
  const waNum = sanitizePhoneToWa(tienda?.contacto?.whatsapp || tienda?.contacto?.telefono);
  if (!waNum) return null;
  const msg = encodeURIComponent(`Hola ${tienda?.nombre}, soy estudiante y vi su descuento de la UPatlautla 👋`);
  return `https://wa.me/${waNum}?text=${msg}`;
}

function telLink(tienda) {
  const tel = tienda?.contacto?.telefono?.replace(/[^\d+]/g, "");
  return tel ? `tel:${tel}` : null;
}

function socialLink(icon, url, label) {
  if (!url) return "";
  return `<a href="${url}" target="_blank" rel="noopener" style="${STYLES.btn}" aria-label="${label}">${icon}<span>${label}</span></a>`;
}

function brandLogoBg(tienda){
  const p = tienda?.brand?.primary   || "var(--accent)";
  const s = tienda?.brand?.secondary || "var(--accent-2, var(--accent))";
  return `
    background:
      radial-gradient(circle at 28% 28%, ${p}, transparent 55%),
      radial-gradient(circle at 70% 70%, ${s}, transparent 55%),
      #101114;
    border:1px solid var(--border);
  `;
}

function logoHTML(tienda) {
  if (tienda?.logoUrl) {
    return `
      <div class="store-logo" style="${brandLogoBg(tienda)}">
        <img src="${tienda.logoUrl}" alt="Logo de ${tienda.nombre}" style="max-width:90%;max-height:90%;border-radius:10px;object-fit:contain;">
      </div>
    `;
  }
  const txt = (tienda?.logoTexto || "LO").slice(0, 3).toUpperCase();
  return `<div class="store-logo" aria-hidden="true" style="${brandLogoBg(tienda)}">${txt}</div>`;
}

function chip(text) {
  return `<span style="${STYLES.chip}">${text}</span>`;
}

function flagsHTML(flags){
  if (!flags) return "";
  const chips = [];
  if (flags.entregaDomicilio) chips.push(chip("🛵 Entrega a domicilio"));
  if (flags.aceptaTarjeta)    chips.push(chip("💳 Acepta tarjeta"));
  if (flags.estacionamiento)  chips.push(chip("🅿️ Estacionamiento"));
  return chips.length ? `<div style="margin-top:8px;">${chips.join("")}</div>` : "";
}

/* ========= HORARIOS: desplegable (accordion) SIEMPRE cerrado ========= */
function horariosHTML(horarios){
  if (!horarios || typeof horarios !== "object") return "";

  const orden = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];

  const items = orden
    .filter(d => horarios[d] != null)
    .map(dia => {
      const rango = String(horarios[dia]);
      const cerrado = /cerrad/i.test(rango);
      return `
        <details class="sch-item">
          <summary>
            <span class="sch-day">${dia}</span>
            <span class="sch-time ${cerrado ? "is-closed" : ""}">${rango}</span>
          </summary>
          <div class="sch-body">
            ${cerrado
              ? `<span class="muted">Este día permanece cerrado.</span>`
              : `<span class="muted">Horarios sujetos a cambios en festivos.</span>`
            }
          </div>
        </details>
      `;
    })
    .join("");

  return `
    <div class="panel schedule">
      <details class="sch-group">
        <summary class="sch-title">🕒 Horarios</summary>
        <div class="sch-list">
          ${items}
        </div>
      </details>
    </div>
  `;
}

function contactoHTML(tienda){
  const web = tienda?.web ? `<a href="${tienda.web}" target="_blank" rel="noopener" style="${STYLES.btn}">🌐 <span>Sitio web</span></a>` : "";
  const wa  = waLink(tienda) ? `<a href="${waLink(tienda)}" target="_blank" rel="noopener" style="${STYLES.btn}">🟢 <span>WhatsApp</span></a>` : "";
  const tel = telLink(tienda) ? `<a href="${telLink(tienda)}" style="${STYLES.btn}">📞 <span>Llamar</span></a>` : "";
  const ig  = socialLink("📸", tienda?.contacto?.instagram, "Instagram");
  const fb  = socialLink("📘", tienda?.contacto?.facebook, "Facebook");
  const map = `<a href="${linkMaps(tienda.mapsQuery || tienda.direccion)}" target="_blank" rel="noopener" style="${STYLES.btn}">📍 <span>Google Maps</span></a>`;

  const row1 = [web, map, wa, tel].filter(Boolean).join("");
  const row2 = [ig, fb].filter(Boolean).join("");

  if (!row1 && !row2) return "";
  return `
    <div class="panel" style="padding:12px; margin-top:12px;">
      <h3 style="${STYLES.h3}">🔗 Enlaces y contacto</h3>
      <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;">${row1}</div>
      ${row2 ? `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;">${row2}</div>` : ""}
    </div>
  `;
}

function productoCardHTML(p){
  const pct = descuentoPct(p.precio, p.descuento);
  const tags = (p.tags || []).map(t => `<span style="${STYLES.tag}">${t}</span>`).join("");
  // Si NO quieres la banda “Destacado”, deja la siguiente línea como cadena vacía:
  const ribbon = p.destacado ? `<span style="${STYLES.ribbon}">Destacado</span>` : "";
  return `
    <div class="prod" style="position:relative;">
      ${ribbon}
      <h4 style="margin: 2px 0 8px; font-size:1rem; display:flex; align-items:center; gap:8px;">
        ${p.nombre}
        ${tags}
      </h4>
      <div class="price">
        <span class="old">${mxn.format(p.precio)}</span>
        <span class="new">${mxn.format(p.descuento)}</span>
        <span class="off">-${pct}%</span>
      </div>
    </div>
  `;
}

const STYLES = {
  h3: "margin:0 0 6px;font-size:1rem;",
  chip: "display:inline-flex;align-items:center;gap:6px;font-size:.75rem;font-weight:700;padding:4px 10px;border-radius:999px;border:1px solid var(--border);background:rgba(255,255,255,.04);margin-right:6px;white-space:nowrap;",
  btn: "display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;border:1px solid var(--border);text-decoration:none;color:var(--text);background:linear-gradient(180deg, rgba(255,255,255,.03), transparent);",
  tag: "display:inline-flex;align-items:center;gap:6px;font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:999px;border:1px solid var(--border);background:rgba(255,255,255,.04);color:var(--muted);",
  ribbon: "position:absolute;top:8px;right:8px;background:var(--primary);color:#111;font-size:.7rem;font-weight:800;padding:3px 8px;border-radius:999px;border:1px solid rgba(0,0,0,.25);"
};

/* ========= Favoritos (localStorage) ========= */
function favKey(catId, storeId){ return `fav:${catId}/${storeId}`; }
function isFav(catId, storeId){ try { return !!localStorage.getItem(favKey(catId,storeId)); } catch { return false; } }
function toggleFav(catId, storeId){
  try {
    const k = favKey(catId,storeId);
    if (localStorage.getItem(k)) localStorage.removeItem(k);
    else localStorage.setItem(k, "1");
  } catch {}
}

/* ========= Render principal ========= */
export function renderDetalle(DATA, catId, storeId){
  const detalle = document.getElementById("detalleContenido");
  const found = findStore(DATA, catId, storeId);
  if (!found){
    detalle.innerHTML = `<div class="muted">No se encontró el negocio.</div>`;
    return;
  }

  const { tienda } = found;

  // Acento por tienda (solo afecta al logo)
  const root = document.documentElement;
  root.style.setProperty("--accent",   tienda?.brand?.primary   || "#56212f");
  root.style.setProperty("--accent-2", tienda?.brand?.secondary || "#876d5b");

  const favActive = isFav(catId, storeId);
  const shareUrl  = `${location.origin}${location.pathname}#${catId}/${storeId}`;

  const productosHTML = (tienda.productos && tienda.productos.length)
    ? tienda.productos.map(productoCardHTML).join("")
    : `<div class="muted">Este negocio no tiene productos cargados aún.</div>`;

  const infoExtra = `
    ${flagsHTML(tienda.flags)}
    ${horariosHTML(tienda.horarios)}
    ${contactoHTML(tienda)}
  `;

  detalle.innerHTML = `
    <div class="store-head">
      ${logoHTML(tienda)}
      <div style="flex:1">
        <h3 style="margin:0;font-size:1.15rem;display:flex;align-items:center;gap:8px;">
          ${tienda.nombre}
          <span class="badge">Descuento estudiante</span>
        </h3>
        <div class="store-meta">
          <span>📍 ${tienda.direccion}</span>
          <a href="${linkMaps(tienda.mapsQuery || tienda.direccion)}" target="_blank" rel="noopener">Ver en Google Maps</a>
        </div>
      </div>

      <!-- Acciones -->
      <div style="display:flex;gap:8px;align-items:center;">
        <button id="btnFav" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);cursor:pointer">
          ${favActive ? "❤️ Quitar" : "🤍 Guardar"}
        </button>
        <button id="btnShare" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);cursor:pointer">
          🔗 Compartir
        </button>
      </div>
    </div>

    <div class="products">${productosHTML}</div>
    ${infoExtra}
  `;

  // Listeners de acciones
  const favBtn = document.getElementById("btnFav");
  if (favBtn) favBtn.onclick = () => {
    toggleFav(catId, storeId);
    renderDetalle(DATA, catId, storeId); // re-render para reflejar cambio
  };

  const shareBtn = document.getElementById("btnShare");
  if (shareBtn) shareBtn.onclick = async () => {
    try{
      if (navigator.share) await navigator.share({ title: tienda.nombre, url: shareUrl });
      else {
        await navigator.clipboard.writeText(shareUrl);
        alert("Enlace copiado 👍");
      }
    }catch{}
  };

  // Forzar horarios SIEMPRE plegados al cargar detalle
  const schGroup = detalle.querySelector(".sch-group");
  if (schGroup) schGroup.open = false;
  detalle.querySelectorAll(".sch-item[open]").forEach(d => d.open = false);

  // Acordeón: si abres un día, cierra los demás
  const schList = detalle.querySelector(".sch-list");
  if (schList) {
    schList.addEventListener("toggle", (ev) => {
      const src = ev.target;
      if (src.matches(".sch-item") && src.open) {
        schList.querySelectorAll(".sch-item[open]").forEach(d => {
          if (d !== src) d.open = false;
        });
      }
    });
  }

  document.getElementById("panelDetalle")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
