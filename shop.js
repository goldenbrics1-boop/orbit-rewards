const STORAGE_KEY = "silverline-demo-products-v3";

const starterProducts = [
  {
    id: "sample-001",
    name: "1 oz Silver Bitcoin Round",
    sku: "SL-BTC-001",
    price: 89,
    weight: "1 oz",
    purity: "Fineness to verify",
    stock: 8,
    status: "active",
    images: [
      "assets/products/silver-bitcoin-round-obverse.jpg",
      "assets/products/silver-bitcoin-round-reverse.jpg"
    ],
    imageLabels: ["Obverse", "Reverse"],
    description: "A one-ounce silver Bitcoin round shown in the supplied obverse and reverse photos. Confirm exact weight, fineness, condition, and provenance before using this as a live listing."
  },
  {
    id: "sample-002",
    name: "1 oz Gold Bitcoin Round",
    sku: "SL-BTC-002",
    price: 129,
    weight: "1 oz",
    purity: "Gold content to verify",
    stock: 4,
    status: "active",
    images: [
      "assets/products/gold-bitcoin-round-obverse.jpg",
      "assets/products/gold-bitcoin-round-slab.jpg"
    ],
    imageLabels: ["Obverse", "Slab"],
    description: "A one-ounce gold Bitcoin round shown in the supplied obverse and slab photos. Confirm exact metal content, weight, condition, and provenance before using this as a live listing."
  },
  {
    id: "sample-003",
    name: "Node Series — Genesis",
    sku: "SL-BTC-003",
    price: 74,
    weight: "1/2 troy oz",
    purity: ".999 fine silver",
    stock: 12,
    status: "active",
    description: "A smaller-format sample round from a fictional node-inspired series, designed for a compact display case. Listing details and price are illustrative."
  },
  {
    id: "sample-004",
    name: "Prooflike Silver Emblem",
    sku: "SL-BTC-004",
    price: 159,
    weight: "1 troy oz",
    purity: ".999 fine silver",
    stock: 0,
    status: "active",
    description: "A sample prooflike finish concept with a polished emblem and satin background. Listing details and price are illustrative."
  }
];

const app = document.querySelector("#app");
const globalError = document.querySelector("#global-error");
const cartDialog = document.querySelector("#cart-dialog");
const cartContent = document.querySelector("#cart-content");
const toast = document.querySelector("#toast");

let products = starterProducts.map((product) => ({ ...product }));
let cart = new Map();
let editingId = null;
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function isValidProduct(product) {
  return product
    && typeof product.id === "string"
    && typeof product.name === "string"
    && typeof product.sku === "string"
    && typeof product.description === "string"
    && typeof product.weight === "string"
    && typeof product.purity === "string"
    && Number.isFinite(product.price)
    && Number.isInteger(product.stock)
    && product.stock >= 0
    && (product.images === undefined || (Array.isArray(product.images) && product.images.every((image) => typeof image === "string" && image.startsWith("assets/products/"))))
    && (product.imageLabels === undefined || (Array.isArray(product.imageLabels) && product.imageLabels.every((label) => typeof label === "string")))
    && (product.status === "active" || product.status === "draft");
}

function loadProducts() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return;
  }

  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed) || !parsed.every(isValidProduct)) {
    throw new Error("Saved sample inventory is not valid. Clear this site's local storage to restore the starter catalog.");
  }
  products = parsed;
}

function saveProducts(nextProducts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProducts));
    products = nextProducts;
    return true;
  } catch (error) {
    console.error("Could not save local demo inventory.", error);
    showToast("Could not save inventory in this browser. Check storage permissions and try again.");
    return false;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function coinArtwork(product, extraClass) {
  const purity = escapeHtml(product.purity);
  const weight = escapeHtml(product.weight);
  return `
    <div class="coin-art ${extraClass || ""}" aria-label="Illustration of a sample silver round">
      <div class="coin-shadow"></div>
      <div class="coin-face">
        <span class="coin-rim-label">SILVERLINE · SAMPLE</span>
        <span class="coin-symbol" aria-hidden="true">₿</span>
        <span class="coin-weight">${weight} · ${purity}</span>
      </div>
    </div>`;
}

function productArtwork(product, extraClass) {
    if (Array.isArray(product.images) && product.images.length > 0) {
      return `<img class="product-photo ${extraClass || ""}" src="${escapeHtml(product.images[0])}" alt="${escapeHtml(product.name)} product photo" loading="lazy">`;
    }
    return coinArtwork(product, extraClass);
}

function productCard(product, index) {
  const id = encodeURIComponent(product.id);
  return `
    <article class="product-card">
      <a class="product-image-link" href="#/products/${id}" aria-label="View ${escapeHtml(product.name)}">
        <span class="product-index">0${index + 1}</span>
        ${productArtwork(product, "card-product-photo")}
        <span class="quick-view">View details <span aria-hidden="true">↗</span></span>
      </a>
      <div class="product-card-info">
        <div class="product-heading">
          <div><p class="product-category">${escapeHtml(product.weight)} · ${escapeHtml(product.purity)}</p><h2><a href="#/products/${id}">${escapeHtml(product.name)}</a></h2></div>
          <strong class="product-price">${money(product.price)}</strong>
        </div>
        <div class="product-card-bottom">
          <span class="stock-note">${product.stock > 0 ? `${product.stock} in sample stock` : "Sample item sold out"}</span>
          <button class="add-icon-button" type="button" data-action="add-cart" data-id="${escapeHtml(product.id)}" ${product.stock === 0 ? "disabled" : ""} aria-label="Add ${escapeHtml(product.name)} to sample bag">+</button>
        </div>
      </div>
    </article>`;
}

function renderShop() {
  const activeProducts = products.filter((product) => product.status === "active");
  app.innerHTML = `
    <section class="shop-hero">
      <div class="hero-copy">
        <p class="eyebrow">METAL MEETS THE MONETARY REVOLUTION</p>
        <h1>Made to hold.<br><span>Made to be remembered.</span></h1>
        <p>Explore a considered collection of physical silver Bitcoin-inspired rounds. This is a storefront prototype with illustrative listings—not an offer for sale.</p>
        <a class="dark-button" href="#collection">Explore the collection <span aria-hidden="true">↓</span></a>
        <div class="hero-proof"><span>01 — COLLECTIBLE DESIGN</span><span>02 — SAMPLE CATALOG</span></div>
      </div>
      <div class="hero-art-wrap">
        <span class="hero-orbit orbit-one"></span><span class="hero-orbit orbit-two"></span>
        ${coinArtwork(activeProducts[0] || starterProducts[0], "hero-coin")}
        <span class="hero-caption">A new kind of keepsake <span>✳</span></span>
      </div>
    </section>

    <section class="collection-section" id="collection">
      <div class="collection-heading">
        <div><p class="eyebrow">THE SAMPLE COLLECTION</p><h2>Silver, with a story.</h2><p>Browse each design, finish, and sample specification.</p></div>
        <label class="search-field"><span aria-hidden="true">⌕</span><input id="product-search" type="search" placeholder="Find a round…" aria-label="Search sample products"></label>
      </div>
      <div class="collection-meta"><span id="product-count">${activeProducts.length} sample designs</span><span>Prices are illustrative · No checkout available</span></div>
      <div class="product-grid" id="product-grid">${activeProducts.map(productCard).join("")}</div>
      <p class="empty-state" id="empty-state" hidden>No sample designs match that search.</p>
    </section>

    <section class="story-strip" id="about">
      <span class="story-mark" aria-hidden="true">S</span>
      <div><p class="eyebrow">A COLLECTOR CONCEPT</p><h2>Objects for ideas worth keeping.</h2><p>Silverline is a design concept exploring physical keepsakes inspired by open monetary networks. Product names, specifications, inventory, and prices shown here are sample data and do not describe verified goods.</p></div>
      <a href="#/about" class="story-link">About the concept <span aria-hidden="true">↗</span></a>
    </section>`;

  const search = document.querySelector("#product-search");
  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();
    const filtered = activeProducts.filter((product) => `${product.name} ${product.sku} ${product.weight} ${product.purity}`.toLowerCase().includes(query));
    document.querySelector("#product-grid").innerHTML = filtered.map(productCard).join("");
    document.querySelector("#product-count").textContent = `${filtered.length} sample ${filtered.length === 1 ? "design" : "designs"}`;
    document.querySelector("#empty-state").hidden = filtered.length !== 0;
  });
}

function renderProduct(id, selectedImageIndex) {
  const product = products.find((item) => item.id === id && item.status === "active");
  if (!product) {
    app.innerHTML = `<section class="not-found"><p class="eyebrow">NOT IN THIS COLLECTION</p><h1>We couldn't find that sample.</h1><a class="dark-button" href="#/">Return to the collection</a></section>`;
    return;
  }

  const productImages = Array.isArray(product.images) ? product.images : [];
  const activeImageIndex = Math.min(selectedImageIndex || 0, Math.max(productImages.length - 1, 0));
  const imageLabel = (index) => product.imageLabels?.[index] || `Photo ${index + 1}`;
  const gallery = productImages.length > 0
    ? `<div class="detail-gallery">
        <div class="detail-main-image"><img src="${escapeHtml(productImages[activeImageIndex])}" alt="${escapeHtml(product.name)} ${escapeHtml(imageLabel(activeImageIndex))} photo"></div>
        <div class="gallery-thumbnails">${productImages.map((image, index) => `<button class="gallery-thumb ${index === activeImageIndex ? "is-selected" : ""}" type="button" data-action="select-product-image" data-index="${index}" aria-pressed="${index === activeImageIndex}" aria-label="Show ${escapeHtml(imageLabel(index))} photo"><img src="${escapeHtml(image)}" alt="" loading="lazy"></button>`).join("")}</div>
        <span class="gallery-note">PHOTOS PROVIDED FOR THIS SAMPLE LISTING</span>
      </div>`
    : `<div class="detail-gallery">${coinArtwork(product, "detail-coin")}<span class="gallery-note">ILLUSTRATIVE DESIGN · NOT A PRODUCT PHOTO</span></div>`;

  app.innerHTML = `
    <div class="product-detail-page">
      <a class="back-link" href="#/">← Back to collection</a>
      <div class="product-detail-grid">
        ${gallery}
        <section class="detail-copy">
          <p class="eyebrow">SILVERLINE · SAMPLE ${escapeHtml(product.sku)}</p>
          <h1>${escapeHtml(product.name)}</h1>
          <div class="detail-price">${money(product.price)} <span>Illustrative sample price</span></div>
          <p class="detail-description">${escapeHtml(product.description)}</p>
          <div class="spec-list">
            <div><span>Sample weight</span><strong>${escapeHtml(product.weight)}</strong></div>
            <div><span>Sample purity</span><strong>${escapeHtml(product.purity)}</strong></div>
            <div><span>Sample availability</span><strong>${product.stock > 0 ? "In sample stock" : "Sold out"}</strong></div>
          </div>
          <div class="detail-add-row">
            <label class="quantity-control">Qty <input id="detail-quantity" type="number" min="1" max="${product.stock}" value="1" ${product.stock === 0 ? "disabled" : ""}></label>
            <button class="dark-button add-to-bag" type="button" data-action="add-cart" data-id="${escapeHtml(product.id)}" ${product.stock === 0 ? "disabled" : ""}>Add to sample bag <span aria-hidden="true">↗</span></button>
          </div>
          <p class="sample-disclosure">Prototype only: adding this item changes a temporary sample bag. There is no checkout, payment, shipping, or real inventory reservation.</p>
        </section>
      </div>
    </div>`;
}

function renderAbout() {
  app.innerHTML = `
    <section class="about-page">
      <p class="eyebrow">ABOUT SILVERLINE</p>
      <h1>Collectible design,<br><span>not a live store.</span></h1>
      <p>Silverline is a visual concept for a specialty shop featuring physical silver Bitcoin-inspired collectibles. This public prototype uses fictional sample listings and illustrative prices to demonstrate catalog, product-detail, bag, and inventory-management interactions.</p>
      <p>No products are being offered for sale here. There is no payment processing, fulfillment, user account, or live inventory.</p>
      <a class="dark-button" href="#/">Browse sample designs <span aria-hidden="true">→</span></a>
    </section>`;
}

function renderAdmin() {
  const editingProduct = products.find((product) => product.id === editingId);
  const inventoryRows = products.map((product) => `
    <tr>
      <td><span class="inventory-product-name">${escapeHtml(product.name)}</span><small>${escapeHtml(product.sku)}</small></td>
      <td>${escapeHtml(product.weight)}</td>
      <td>${money(product.price)}</td>
      <td><span class="${product.stock === 0 ? "stock-zero" : ""}">${product.stock}</span></td>
      <td><span class="status-chip ${product.status}">${product.status}</span></td>
      <td class="row-actions"><button type="button" data-action="edit-product" data-id="${escapeHtml(product.id)}">Edit</button><button type="button" data-action="delete-product" data-id="${escapeHtml(product.id)}" aria-label="Delete ${escapeHtml(product.name)}">×</button></td>
    </tr>`).join("");

  app.innerHTML = `
    <section class="admin-page">
      <div class="admin-heading">
        <div><p class="eyebrow">STORE MANAGEMENT</p><h1>Products & inventory</h1><p class="subtitle">Manage sample catalog entries in this browser.</p></div>
        <a class="back-link" href="#/">← View storefront</a>
      </div>
      <div class="admin-warning"><strong>Prototype admin — not secure or shared.</strong> There is no sign-in, server, or access control. Changes are saved only in this browser's local storage; they do not update the public catalog for other visitors. Do not enter real business data.</div>
      <div class="admin-layout">
        <section class="inventory-panel">
          <div class="panel-heading"><div><p class="eyebrow">CATALOG</p><h2>Inventory <span>${products.length}</span></h2></div><button class="dark-button compact-button" type="button" data-action="new-product">+ Add product</button></div>
          <div class="table-wrap">
            <table><thead><tr><th>Product</th><th>Weight</th><th>Sample price</th><th>Stock</th><th>Status</th><th aria-label="Actions"></th></tr></thead>
            <tbody>${inventoryRows || `<tr><td class="table-empty" colspan="6">No products yet. Add your first sample listing.</td></tr>`}</tbody></table>
          </div>
        </section>
        <section class="editor-panel" id="product-editor">
          <p class="eyebrow">${editingProduct ? "EDIT LISTING" : "NEW LISTING"}</p>
          <h2>${editingProduct ? "Update product" : "Add a product"}</h2>
          <p class="editor-note">Fields below describe illustrative sample products only.</p>
          <form id="product-form" novalidate>
            <label>Product name<input name="name" required maxlength="80" value="${escapeHtml(editingProduct?.name || "")}" placeholder="e.g. Heritage Silver Round"></label>
            <div class="form-two-col">
              <label>SKU<input name="sku" required maxlength="32" value="${escapeHtml(editingProduct?.sku || "")}" placeholder="SL-BTC-005"></label>
              <label>Sample price (USD)<input name="price" type="number" min="0.01" max="1000000" step="0.01" required value="${editingProduct ? editingProduct.price : ""}" placeholder="89.00"></label>
            </div>
            <div class="form-two-col">
              <label>Weight<input name="weight" required maxlength="40" value="${escapeHtml(editingProduct?.weight || "")}" placeholder="1 troy oz"></label>
              <label>Purity<input name="purity" required maxlength="40" value="${escapeHtml(editingProduct?.purity || "")}" placeholder=".999 fine silver"></label>
            </div>
            <div class="form-two-col">
              <label>Sample stock quantity<input name="stock" type="number" min="0" max="100000" step="1" required value="${editingProduct ? editingProduct.stock : "1"}"></label>
              <label>Listing status<select name="status"><option value="active" ${editingProduct?.status !== "draft" ? "selected" : ""}>Active in sample shop</option><option value="draft" ${editingProduct?.status === "draft" ? "selected" : ""}>Draft — hidden</option></select></label>
            </div>
            <label>Description<textarea name="description" rows="4" required maxlength="600" placeholder="Describe this illustrative listing…">${escapeHtml(editingProduct?.description || "")}</textarea></label>
            <p class="form-error" id="form-error" role="alert"></p>
            <div class="form-actions"><button class="dark-button" type="submit">${editingProduct ? "Save changes" : "Add sample product"}</button>${editingProduct ? `<button class="cancel-button" type="button" data-action="cancel-edit">Cancel</button>` : ""}</div>
          </form>
        </section>
      </div>
    </section>`;
}

function routeFromHash() {
  const route = window.location.hash.slice(1) || "/";
  if (route === "/admin") {
    editingId = null;
    renderAdmin();
    setActiveNav("admin");
    return;
  }
  if (route === "/about") {
    renderAbout();
    setActiveNav("about");
    return;
  }
  if (route.startsWith("/products/")) {
    let id;
    try {
      id = decodeURIComponent(route.slice("/products/".length));
    } catch (error) {
      console.error("Invalid product link.", error);
      id = "";
    }
    renderProduct(id);
    setActiveNav("shop");
    return;
  }
  editingId = null;
  renderShop();
  setActiveNav("shop");
}

function setActiveNav(route) {
  document.querySelectorAll("[data-route]").forEach((link) => {
    const active = link.dataset.route === route;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function updateCartCount() {
  const count = [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector("#cart-count").textContent = String(count);
  document.querySelector("#cart-open").setAttribute("aria-label", `Open sample shopping bag, ${count} items`);
}

function addToCart(id, quantity) {
  const product = products.find((item) => item.id === id && item.status === "active");
  if (!product) {
    showToast("That sample listing is no longer available.");
    return;
  }
  const requested = Number(quantity);
  if (!Number.isInteger(requested) || requested < 1) {
    showToast("Choose a quantity of at least one.");
    return;
  }
  const currentQuantity = cart.get(id)?.quantity || 0;
  if (currentQuantity + requested > product.stock) {
    showToast("That quantity exceeds the sample stock shown.");
    return;
  }
  cart.set(id, { quantity: currentQuantity + requested });
  updateCartCount();
  renderCart();
  showToast("Added to your sample bag.");
}

function renderCart() {
  const cartItems = [...cart.entries()].map(([id, entry]) => {
    const product = products.find((item) => item.id === id);
    if (!product) return null;
    return { product, quantity: entry.quantity };
  }).filter(Boolean);

  if (cartItems.length === 0) {
    cartContent.innerHTML = `<div class="cart-empty"><span aria-hidden="true">◌</span><h3>Your sample bag is empty.</h3><p>Browse the collection and add an illustrative listing.</p><a class="dark-button" href="#/" data-action="close-cart">Explore the collection</a></div>`;
    return;
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  cartContent.innerHTML = `
    <div class="cart-items">${cartItems.map(({ product, quantity }) => `
      <div class="cart-item">
        ${productArtwork(product, "cart-product-photo")}
        <div class="cart-item-copy"><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.weight)} · sample listing</small><span>${money(product.price)}</span>
          <div class="cart-quantity-control"><button type="button" data-action="cart-quantity" data-id="${escapeHtml(product.id)}" data-step="-1" aria-label="Remove one ${escapeHtml(product.name)}">−</button><span>${quantity}</span><button type="button" data-action="cart-quantity" data-id="${escapeHtml(product.id)}" data-step="1" aria-label="Add one ${escapeHtml(product.name)}">+</button><button class="remove-item" type="button" data-action="remove-cart" data-id="${escapeHtml(product.id)}">Remove</button></div>
        </div>
      </div>`).join("")}</div>
      <div class="cart-summary"><div><span>Illustrative subtotal</span><strong>${money(subtotal)}</strong></div><p>Shipping and taxes aren't calculated. This prototype does not accept orders or payments.</p><button class="dark-button checkout-button" type="button" disabled>Checkout unavailable in demo</button></div>`;
}

function beginEdit(id) {
  editingId = id;
  renderAdmin();
  document.querySelector("#product-editor").scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleAppClick(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  if (action === "add-cart") {
    const quantity = document.querySelector("#detail-quantity")?.value || "1";
    addToCart(id, quantity);
  } else if (action === "new-product") {
    editingId = null;
    renderAdmin();
    document.querySelector('[name="name"]').focus();
  } else if (action === "edit-product") {
    beginEdit(id);
  } else if (action === "cancel-edit") {
    editingId = null;
    renderAdmin();
  } else if (action === "delete-product") {
    const product = products.find((item) => item.id === id);
    if (!product || !window.confirm(`Delete the sample listing "${product.name}"?`)) return;
    const nextProducts = products.filter((item) => item.id !== id);
    if (saveProducts(nextProducts)) {
      cart.delete(id);
      renderAdmin();
      updateCartCount();
      showToast("Sample listing deleted from this browser.");
    }
  } else if (action === "cart-quantity") {
    const entry = cart.get(id);
    const product = products.find((item) => item.id === id);
    if (!entry || !product) return;
    const nextQuantity = entry.quantity + Number(button.dataset.step);
    if (nextQuantity < 1) cart.delete(id);
    else if (nextQuantity <= product.stock) cart.set(id, { quantity: nextQuantity });
    else showToast("That quantity exceeds the sample stock shown.");
    updateCartCount();
    renderCart();
  } else if (action === "remove-cart") {
    cart.delete(id);
    updateCartCount();
    renderCart();
  } else if (action === "close-cart") {
    cartDialog.close();
  } else if (action === "select-product-image") {
    const route = window.location.hash.slice(1);
    if (route.startsWith("/products/")) {
      try {
        renderProduct(decodeURIComponent(route.slice("/products/".length)), Number(button.dataset.index));
      } catch (error) {
        console.error("Could not select the product photo.", error);
        showToast("Could not open that product photo.");
      }
    }
  }
}

function handleProductForm(event) {
  if (event.target.id !== "product-form") return;
  event.preventDefault();

  const form = event.target;
  const values = new FormData(form);
  const name = String(values.get("name")).trim();
  const sku = String(values.get("sku")).trim().toUpperCase();
  const price = Number(values.get("price"));
  const weight = String(values.get("weight")).trim();
  const purity = String(values.get("purity")).trim();
  const stock = Number(values.get("stock"));
  const status = String(values.get("status"));
  const description = String(values.get("description")).trim();
  const error = document.querySelector("#form-error");

  if (!name || !sku || !weight || !purity || !description || !Number.isFinite(price) || price <= 0 || price > 1000000 || !Number.isInteger(stock) || stock < 0 || stock > 100000 || !["active", "draft"].includes(status)) {
    error.textContent = "Enter a name, SKU, weight, purity, and description. Price must be positive; stock must be a whole number from 0 to 100,000.";
    return;
  }
  if (products.some((product) => product.sku.toLowerCase() === sku.toLowerCase() && product.id !== editingId)) {
    error.textContent = "That SKU is already used by another sample listing.";
    return;
  }

  const id = editingId || (crypto.randomUUID ? crypto.randomUUID() : `sample-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const existingProduct = editingId ? products.find((product) => product.id === editingId) : null;
  const nextProduct = {
    id,
    name,
    sku,
    price,
    weight,
    purity,
    stock,
    status,
    description,
    ...(existingProduct?.images ? { images: existingProduct.images } : {}),
    ...(existingProduct?.imageLabels ? { imageLabels: existingProduct.imageLabels } : {})
  };
  const nextProducts = editingId
    ? products.map((product) => product.id === editingId ? nextProduct : product)
    : [...products, nextProduct];

  if (saveProducts(nextProducts)) {
    editingId = null;
    renderAdmin();
    showToast("Sample catalog saved in this browser only.");
  }
}

document.querySelector("#cart-open").addEventListener("click", () => {
  renderCart();
  cartDialog.showModal();
});
document.querySelector("#cart-close").addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});
app.addEventListener("click", handleAppClick);
app.addEventListener("submit", handleProductForm);
window.addEventListener("hashchange", routeFromHash);

try {
  loadProducts();
} catch (error) {
  console.error("Could not load sample inventory.", error);
  globalError.hidden = false;
  globalError.textContent = `${error.message} The storefront is using the built-in sample catalog for this visit; inventory edits may not persist.`;
}

updateCartCount();
routeFromHash();
