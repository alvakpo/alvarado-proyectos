/**
 * ALVARADO PROYECTOS - Sistema de Donación / Aporte de Materiales
 * Proyecto 1: Cerrar la Villa Deportiva
 * Etapa 1: Primeros 255 metros de Paredón Lineal
 * Club Atlético Alvarado - Mar del Plata
 */

// Catálogo de materiales necesarios para los primeros 255 metros de paredón
const MATERIALS = [
  {
    id: 'bloques',
    name: 'Bloques',
    category: 'muros',
    redCount: '3.700',
    unitLabel: 'unid',
    unitShort: 'c/u',
    price: 1700,
    step: 1
  },
  {
    id: 'hierro-12',
    name: 'Hierro del 12',
    category: 'hierros',
    redCount: '40',
    unitLabel: 'barras',
    unitShort: 'c/u',
    price: 21746,
    step: 1
  },
  {
    id: 'hierro-10',
    name: 'Hierro del 10',
    category: 'hierros',
    redCount: '20',
    unitLabel: 'barras',
    unitShort: 'c/u',
    price: 15000,
    step: 1
  },
  {
    id: 'hierro-8',
    name: 'Hierro del 8',
    category: 'hierros',
    redCount: '60',
    unitLabel: 'barras',
    unitShort: 'c/u',
    price: 9700,
    step: 1
  },
  {
    id: 'hierro-6',
    name: 'Hierro del 6',
    category: 'hierros',
    redCount: '60',
    unitLabel: 'barras',
    unitShort: 'c/u',
    price: 5600,
    step: 1
  },
  {
    id: 'granza',
    name: 'Granza',
    category: 'aridos',
    redCount: '10',
    unitLabel: 'm³',
    unitShort: 'c/u',
    price: 70000,
    step: 1
  },
  {
    id: 'arena',
    name: 'Arena',
    category: 'aridos',
    redCount: '20',
    unitLabel: 'm³',
    unitShort: 'c/u',
    price: 43609,
    step: 1
  },
  {
    id: 'cemento',
    name: 'Cemento',
    category: 'aridos',
    redCount: '80',
    unitLabel: 'bolsas',
    unitShort: 'c/u',
    price: 16000,
    step: 1
  },
  {
    id: 'plasticor',
    name: 'Plasticor',
    category: 'aridos',
    redCount: '60',
    unitLabel: 'bolsas',
    unitShort: 'c/u',
    price: 10000,
    step: 1
  },
  {
    id: 'alambre',
    name: 'Alambre',
    category: 'hierros',
    redCount: '15',
    unitLabel: 'kg',
    unitShort: 'c/u',
    price: 4500,
    step: 1
  }
];

// Estado global de la donación/compra
let cart = {};

try {
  const savedCart = localStorage.getItem('alvarado_cart_v4');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
} catch (e) {
  console.warn(e);
}

// Formateador de moneda en ARS
const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0
});

function formatMoney(amount) {
  return currencyFormatter.format(amount);
}

function persistCart() {
  try {
    localStorage.setItem('alvarado_cart_v4', JSON.stringify(cart));
  } catch (e) {
    console.warn(e);
  }
}

// RENDERIZADO DE LOS MATERIALES EN EL MISMO CUADRADO
function renderMaterialsList(filter = 'all') {
  const container = document.getElementById('materials-list-container');
  if (!container) return;

  const filtered = filter === 'all'
    ? MATERIALS
    : MATERIALS.filter(m => m.category === filter);

  container.innerHTML = filtered.map(mat => {
    const qty = cart[mat.id] || 0;
    const subtotal = qty * mat.price;
    const isSelected = qty > 0;

    return `
      <div
        id="item-row-${mat.id}"
        class="material-chip ${isSelected ? 'chip-selected' : ''}"
        data-category="${mat.category}"
      >
        <!-- Cantidad necesaria + unidad -->
        <div class="chip-num" aria-hidden="true">
          <span class="chip-num-main">${mat.redCount}</span>
          <span class="chip-num-unit">${mat.unitLabel}</span>
        </div>

        <!-- Nombre + precio unitario -->
        <div class="chip-info">
          <span class="chip-name">${mat.name}</span>
          <span class="chip-uprice">${formatMoney(mat.price)} c/u</span>
        </div>

        <!-- Controles [-][qty][+] -->
        <div class="chip-controls" role="group" aria-label="Cantidad de ${mat.name}">
          <button
            type="button"
            onclick="changeQty('${mat.id}', -1)"
            class="chip-btn chip-minus"
            ${qty === 0 ? 'disabled' : ''}
            aria-label="Disminuir"
          >−</button>
          <input
            type="number"
            min="0"
            value="${qty}"
            id="input-${mat.id}"
            onchange="setManualQty('${mat.id}', this.value)"
            class="chip-qty"
            aria-label="Cantidad"
          >
          <button
            type="button"
            onclick="changeQty('${mat.id}', 1)"
            class="chip-btn chip-plus"
            aria-label="Aumentar"
          >+</button>
        </div>

        <!-- Subtotal (sólo visible cuando qty > 0) -->
        ${isSelected
        ? `<div class="chip-subtotal">${formatMoney(subtotal)}</div>`
        : `<div class="chip-subtotal" style="color:#cbd5e1">$&nbsp;0</div>`
      }
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
}

// CONTROL DE CANTIDADES
function changeQty(materialId, delta) {
  const current = cart[materialId] || 0;
  const mat = MATERIALS.find(m => m.id === materialId);
  const step = mat ? (mat.step || 1) : 1;
  const next = Math.max(0, current + (delta * step));

  if (next === 0) {
    delete cart[materialId];
  } else {
    cart[materialId] = next;
  }

  persistCart();
  updateUI();

  if (delta > 0 && mat) {
    showToast(`Sumaste ${mat.name} al aporte`);
  }
}

function setManualQty(materialId, val) {
  const parsed = parseInt(val, 10);
  if (isNaN(parsed) || parsed <= 0) {
    delete cart[materialId];
  } else {
    cart[materialId] = parsed;
  }
  persistCart();
  updateUI();
}

// ACTUALIZACIÓN DE INTERFAZ Y TOTALES
function updateUI() {
  let totalItemsCount = 0;
  let totalPrice = 0;

  MATERIALS.forEach(mat => {
    const qty = cart[mat.id] || 0;
    const subtotal = qty * mat.price;
    totalItemsCount += qty;
    totalPrice += subtotal;
  });

  const activeBtn = document.querySelector('.filter-btn.active');
  const cat = activeBtn ? activeBtn.dataset.cat : 'all';
  renderMaterialsList(cat);

  // Header Badge
  const headerBadge = document.getElementById('header-cart-badge');
  if (headerBadge) {
    headerBadge.textContent = totalItemsCount;
    headerBadge.classList.toggle('hidden', totalItemsCount === 0);
  }

  // Total en la caja del cuadrado
  const mainTotalDisplay = document.getElementById('main-total-amount');
  const mainItemsCount = document.getElementById('main-items-count');

  if (mainTotalDisplay) mainTotalDisplay.textContent = formatMoney(totalPrice);
  if (mainItemsCount) mainItemsCount.textContent = `${totalItemsCount} ${totalItemsCount === 1 ? 'material seleccionado' : 'materiales seleccionados'} para el paredón`;

  // Barra Sticky
  const stickyBar = document.getElementById('sticky-cart-bar');
  const stickyTotal = document.getElementById('sticky-cart-total');
  const stickyCount = document.getElementById('sticky-cart-count');

  if (stickyBar && stickyTotal && stickyCount) {
    stickyTotal.textContent = formatMoney(totalPrice);
    stickyCount.textContent = `${totalItemsCount} materiales`;

    if (totalPrice > 0) {
      stickyBar.classList.add('visible');
    } else {
      stickyBar.classList.remove('visible');
    }
  }

  // Modal checkout
  renderModalSummary(totalItemsCount, totalPrice);
}

// RENDERIZADO DEL RESUMEN EN EL MODAL DE PAGO
function renderModalSummary(totalCount, totalPrice) {
  const container = document.getElementById('cart-items-container');
  const modalTotal = document.getElementById('modal-pay-total');

  if (modalTotal) modalTotal.textContent = formatMoney(totalPrice);
  if (!container) return;

  const entries = Object.entries(cart);

  if (entries.length === 0) {
    container.innerHTML = `
      <div class="text-center py-6 text-slate-400">
        <p class="text-xs">No seleccionaste ningún material todavía.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = entries.map(([id, qty]) => {
    const mat = MATERIALS.find(m => m.id === id);
    if (!mat) return '';
    const itemTotal = qty * mat.price;

    return `
      <div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
        <div>
          <span class="font-bold text-slate-900">${mat.name}</span>
          <span class="text-slate-500 block text-[11px]">${qty} x ${formatMoney(mat.price)}</span>
        </div>
        <span class="font-extrabold text-alva-blue">${formatMoney(itemTotal)}</span>
      </div>
    `;
  }).join('');
}

// APERTURA DE CHECKOUT MODAL
function openCheckoutModal() {
  let total = 0;
  Object.entries(cart).forEach(([id, qty]) => {
    const m = MATERIALS.find(mat => mat.id === id);
    if (m) total += qty * m.price;
  });

  if (total === 0) {
    showToast('Sumá al menos un material antes de pagar');
    const listEl = document.getElementById('materials-square-container');
    if (listEl) listEl.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.classList.add('drawer-open');
  }
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.classList.remove('drawer-open');
  }
}

// ACCIONES DE PAGO DENTRO DEL MODAL
function payViaWhatsApp() {
  const entries = Object.entries(cart);
  if (entries.length === 0) return;

  const nameInput = document.getElementById('checkout-name-input');
  const hinchaName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Hincha de Alvarado';

  let lines = [];
  lines.push(`🟦⬜ *APORTE PAREDÓN - VILLA DEPORTIVA ALVARADO* ⬜🟦`);
  lines.push(`*Etapa 1: Primeros 255 metros de Paredón Lineal*\n`);
  lines.push(`👤 *Hincha / Colaborador:* ${hinchaName}`);
  lines.push(`🧱 *Materiales seleccionados para la obra:*`);

  let total = 0;
  entries.forEach(([id, qty]) => {
    const mat = MATERIALS.find(m => m.id === id);
    if (mat) {
      const sub = qty * mat.price;
      total += sub;
      lines.push(`• ${qty}x ${mat.name} (${formatMoney(sub)})`);
    }
  });

  lines.push(`\n💰 *TOTAL A PAGAR / DONAR: ${formatMoney(total)}*`);
  lines.push(`\n¡Hola! Quiero coordinar el pago o entrega de estos materiales para la obra del paredón.`);

  const fullText = encodeURIComponent(lines.join('\n'));
  window.open(`https://api.whatsapp.com/send?text=${fullText}`, '_blank');
}

function payViaMercadoPago() {
  showToast('Redirigiendo a coordinación de pago...');
  setTimeout(() => {
    payViaWhatsApp();
  }, 600);
}

// CAMBIO DE IMAGEN EN LA GALERÍA DEL PAREDÓN
function switchWallImage(src, caption, btnEl) {
  const imgEl = document.getElementById('main-wall-photo');
  const capEl = document.getElementById('wall-photo-caption');

  if (imgEl) {
    imgEl.style.opacity = '0.3';
    setTimeout(() => {
      imgEl.src = src;
      imgEl.style.opacity = '1';
    }, 150);
  }

  if (capEl && caption) {
    capEl.textContent = caption;
  }

  // Activar botón
  const btns = document.querySelectorAll('.wall-tab-btn');
  btns.forEach(b => {
    b.classList.remove('bg-alva-blue', 'text-white', 'shadow');
    b.classList.add('bg-slate-100', 'text-slate-600');
  });
  if (btnEl) {
    btnEl.classList.add('bg-alva-blue', 'text-white', 'shadow');
    btnEl.classList.remove('bg-slate-100', 'text-slate-600');
  }
}

// TOAST
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-item bg-slate-900 text-white text-xs sm:text-sm font-semibold py-2.5 px-4 rounded-xl shadow-xl flex items-center gap-2 border border-slate-700 pointer-events-auto';
  toast.innerHTML = `
    <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', () => {
  renderMaterialsList('all');
  updateUI();

  // Botones de PAGAR
  const mainPayBtn = document.getElementById('main-pay-btn');
  if (mainPayBtn) mainPayBtn.addEventListener('click', openCheckoutModal);

  const stickyPayBtn = document.getElementById('sticky-pay-btn');
  if (stickyPayBtn) stickyPayBtn.addEventListener('click', openCheckoutModal);

  // Cerrar Modal
  const closeCheckoutBtn = document.getElementById('close-checkout-modal-btn');
  if (closeCheckoutBtn) closeCheckoutBtn.addEventListener('click', closeCheckoutModal);

  const modalOverlay = document.getElementById('checkout-modal');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeCheckoutModal();
    });
  }

  // Acciones modal
  const waBtn = document.getElementById('modal-pay-whatsapp-btn');
  if (waBtn) waBtn.addEventListener('click', payViaWhatsApp);

  const mpBtn = document.getElementById('modal-pay-mp-btn');
  if (mpBtn) mpBtn.addEventListener('click', payViaMercadoPago);

  // Filtros
  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => {
        b.classList.remove('active', 'bg-alva-navy', 'text-white');
        b.classList.add('bg-white', 'text-slate-700');
      });
      btn.classList.add('active', 'bg-alva-navy', 'text-white');
      btn.classList.remove('bg-white', 'text-slate-700');
      renderMaterialsList(btn.dataset.cat);
    });
  });

  // ESC cierra modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCheckoutModal();
  });
});
