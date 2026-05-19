const storageKey = "bytestore-products";
const cartKey = "bytestore-cart";
const adminSessionKey = "bytestore-admin-unlocked";
const adminPassword = "admin123";
const whatsappNumber = "5500000000000";

const starterProducts = [
  {
    id: crypto.randomUUID(),
    name: "Teclado mecanico compacto K82",
    price: 289.9,
    stock: 14,
    category: "Gamer",
    image:
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=900&q=80",
    description: "Switches responsivos, iluminacao RGB e formato compacto para liberar espaco na mesa.",
    spec: "Bluetooth, USB-C, RGB, ABNT2",
  },
  {
    id: crypto.randomUUID(),
    name: "Carregador turbo GaN 65W",
    price: 159.9,
    stock: 22,
    category: "Carregadores",
    image:
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80",
    description: "Carregamento rapido para notebooks leves, tablets e celulares compativeis.",
    spec: "USB-C PD, 65W, bivolt",
  },
  {
    id: crypto.randomUUID(),
    name: "Mouse sem fio precision MX",
    price: 119.9,
    stock: 18,
    category: "Computador",
    image:
      "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80",
    description: "Sensor preciso, clique silencioso e bateria de longa duracao para produtividade diaria.",
    spec: "2.4 GHz, 3200 DPI, ergonomico",
  },
  {
    id: crypto.randomUUID(),
    name: "Suporte magnetico para celular",
    price: 79.9,
    stock: 31,
    category: "Celular",
    image:
      "https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=900&q=80",
    description: "Base ajustavel para mesa, chamadas de video e leitura com o aparelho sempre visivel.",
    spec: "Aluminio, articulado, magnetico",
  },
  {
    id: crypto.randomUUID(),
    name: "Cabo USB-C reforcado 2m",
    price: 39.9,
    stock: 46,
    category: "Cabos",
    image:
      "https://images.unsplash.com/photo-1625948515291-69613efd103f?auto=format&fit=crop&w=900&q=80",
    description: "Cabo trancado para carga e transferencia, ideal para mesa, carro e mochila.",
    spec: "USB-C, 2m, nylon trancado",
  },
  {
    id: crypto.randomUUID(),
    name: "Organizador de cabos desk pro",
    price: 54.9,
    stock: 27,
    category: "Organizacao",
    image:
      "https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=900&q=80",
    description: "Clips e canaletas adesivas para deixar o setup limpo e facil de manter.",
    spec: "Adesivo 3M, silicone, kit com 12",
  },
];

let products = loadProducts();
let cart = loadCart();

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const els = {
  navLinks: document.querySelectorAll(".nav-link"),
  storeView: document.querySelector("#storeView"),
  adminView: document.querySelector("#adminView"),
  productGrid: document.querySelector("#productGrid"),
  categoryFilter: document.querySelector("#categoryFilter"),
  searchInput: document.querySelector("#searchInput"),
  sortSelect: document.querySelector("#sortSelect"),
  productForm: document.querySelector("#productForm"),
  adminLogin: document.querySelector("#adminLogin"),
  adminPanel: document.querySelector("#adminPanel"),
  adminLoginForm: document.querySelector("#adminLoginForm"),
  adminPassword: document.querySelector("#adminPassword"),
  productId: document.querySelector("#productId"),
  nameInput: document.querySelector("#nameInput"),
  priceInput: document.querySelector("#priceInput"),
  stockInput: document.querySelector("#stockInput"),
  categoryInput: document.querySelector("#categoryInput"),
  imageInput: document.querySelector("#imageInput"),
  descriptionInput: document.querySelector("#descriptionInput"),
  specInput: document.querySelector("#specInput"),
  clearForm: document.querySelector("#clearForm"),
  resetProducts: document.querySelector("#resetProducts"),
  logoutAdmin: document.querySelector("#logoutAdmin"),
  adminList: document.querySelector("#adminList"),
  adminCount: document.querySelector("#adminCount"),
  cartDrawer: document.querySelector("#cartDrawer"),
  openCart: document.querySelector("#openCart"),
  closeCart: document.querySelector("#closeCart"),
  cartItems: document.querySelector("#cartItems"),
  cartCount: document.querySelector("#cartCount"),
  cartTotal: document.querySelector("#cartTotal"),
  checkoutButton: document.querySelector("#checkoutButton"),
  toast: document.querySelector("#toast"),
};

function loadProducts() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    localStorage.setItem(storageKey, JSON.stringify(starterProducts));
    return starterProducts;
  }
  return JSON.parse(saved);
}

function loadCart() {
  return JSON.parse(localStorage.getItem(cartKey) || "[]");
}

function saveProducts() {
  localStorage.setItem(storageKey, JSON.stringify(products));
}

function saveCart() {
  localStorage.setItem(cartKey, JSON.stringify(cart));
}

function showRoute() {
  const route = location.hash.replace("#", "") || "loja";
  const isAdmin = route === "admin";

  els.storeView.classList.toggle("active", !isAdmin);
  els.adminView.classList.toggle("active", isAdmin);
  els.adminView.classList.toggle("unlocked", isAdminUnlocked());
  els.navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.route === route || (!isAdmin && link.dataset.route === "loja"));
  });

  if (isAdmin && !isAdminUnlocked()) {
    setTimeout(() => els.adminPassword.focus(), 0);
  }
}

function categories() {
  return ["Todos", ...new Set(products.map((product) => product.category))];
}

function renderFilters() {
  const current = els.categoryFilter.value || "Todos";
  els.categoryFilter.innerHTML = categories()
    .map((category) => `<option ${category === current ? "selected" : ""}>${category}</option>`)
    .join("");
}

function filteredProducts() {
  const term = els.searchInput.value.trim().toLowerCase();
  const category = els.categoryFilter.value || "Todos";
  const sorted = products
    .filter((product) => {
      const matchesTerm = [product.name, product.description, product.spec, product.category]
        .join(" ")
        .toLowerCase()
        .includes(term);
      const matchesCategory = category === "Todos" || product.category === category;
      return matchesTerm && matchesCategory;
    })
    .sort((a, b) => {
      if (els.sortSelect.value === "priceAsc") return a.price - b.price;
      if (els.sortSelect.value === "priceDesc") return b.price - a.price;
      if (els.sortSelect.value === "name") return a.name.localeCompare(b.name, "pt-BR");
      return b.stock - a.stock;
    });

  return sorted;
}

function renderProducts() {
  const visibleProducts = filteredProducts();
  els.productGrid.innerHTML = visibleProducts.length
    ? visibleProducts.map(productCard).join("")
    : `<div class="empty-state">Nenhum produto encontrado.</div>`;
}

function productCard(product) {
  const whatsappMessage = encodeURIComponent(
    `Ola! Tenho interesse em comprar: ${product.name} por ${currency.format(product.price)}. Sou da regiao.`
  );
  const mercadoLivreSearch = encodeURIComponent(product.name);

  return `
    <article class="product-card">
      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
      <div class="product-body">
        <div class="product-meta">
          <span class="chip">${escapeHtml(product.category)}</span>
          <span class="stock">${product.stock} em estoque</span>
        </div>
        <h2>${escapeHtml(product.name)}</h2>
        <p>${escapeHtml(product.description)}</p>
        <span class="chip">${escapeHtml(product.spec)}</span>
        <div class="product-meta">
          <strong class="price">${currency.format(product.price)}</strong>
        </div>
        <div class="buy-actions">
          <a class="whatsapp-button" href="https://wa.me/${whatsappNumber}?text=${whatsappMessage}" target="_blank" rel="noopener">
            Comprar pelo WhatsApp
          </a>
          <a class="mercado-button" href="https://lista.mercadolivre.com.br/${mercadoLivreSearch}" target="_blank" rel="noopener">
            Comprar pelo Mercado Livre
          </a>
        </div>
        <button class="ghost-button full" type="button" data-add="${product.id}" ${product.stock === 0 ? "disabled" : ""}>
          ${product.stock === 0 ? "Sem estoque" : "Adicionar ao carrinho"}
        </button>
      </div>
    </article>
  `;
}

function renderAdmin() {
  els.adminCount.textContent = `${products.length} ${products.length === 1 ? "item" : "itens"}`;
  els.adminList.innerHTML = products.length
    ? products.map(adminItem).join("")
    : `<div class="empty-state">Cadastre o primeiro produto para publicar na loja.</div>`;
}

function adminItem(product) {
  return `
    <article class="admin-item">
      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
      <div>
        <h3>${escapeHtml(product.name)}</h3>
        <p>${currency.format(product.price)} · ${escapeHtml(product.category)} · estoque ${product.stock}</p>
      </div>
      <div class="item-actions">
        <button class="small-button" type="button" data-edit="${product.id}">Editar</button>
        <button class="small-button danger-button" type="button" data-delete="${product.id}">Excluir</button>
      </div>
    </article>
  `;
}

function renderCart() {
  const fullItems = cart
    .map((item) => ({ ...item, product: products.find((product) => product.id === item.id) }))
    .filter((item) => item.product);
  const totalQty = fullItems.reduce((sum, item) => sum + item.qty, 0);
  const total = fullItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  els.cartCount.textContent = totalQty;
  els.cartTotal.textContent = currency.format(total);
  els.cartItems.innerHTML = fullItems.length
    ? fullItems.map(cartLine).join("")
    : `<div class="empty-state">Seu carrinho esta vazio.</div>`;
}

function cartLine(item) {
  return `
    <article class="cart-line">
      <img src="${escapeHtml(item.product.image)}" alt="${escapeHtml(item.product.name)}">
      <div>
        <h3>${escapeHtml(item.product.name)}</h3>
        <div class="qty-row">
          <span>${currency.format(item.product.price)}</span>
          <div>
            <button type="button" data-qty="${item.id}" data-delta="-1">-</button>
            <strong>${item.qty}</strong>
            <button type="button" data-qty="${item.id}" data-delta="1">+</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  const existing = cart.find((item) => item.id === id);
  const currentQty = existing?.qty || 0;

  if (!product || currentQty >= product.stock) {
    showToast("Estoque maximo atingido.");
    return;
  }

  if (existing) existing.qty += 1;
  else cart.push({ id, qty: 1 });

  saveCart();
  renderCart();
  showToast("Produto adicionado ao carrinho.");
}

function updateQty(id, delta) {
  const product = products.find((item) => item.id === id);
  const existing = cart.find((item) => item.id === id);
  if (!existing || !product) return;

  existing.qty += delta;
  if (existing.qty <= 0) cart = cart.filter((item) => item.id !== id);
  if (existing.qty > product.stock) existing.qty = product.stock;

  saveCart();
  renderCart();
}

function submitProduct(event) {
  event.preventDefault();
  if (!isAdminUnlocked()) {
    showToast("Entre no admin antes de cadastrar produtos.");
    return;
  }

  const product = {
    id: els.productId.value || crypto.randomUUID(),
    name: els.nameInput.value.trim(),
    price: Number(els.priceInput.value),
    stock: Number(els.stockInput.value),
    category: els.categoryInput.value,
    image: els.imageInput.value.trim(),
    description: els.descriptionInput.value.trim(),
    spec: els.specInput.value.trim(),
  };

  const index = products.findIndex((item) => item.id === product.id);
  if (index >= 0) products[index] = product;
  else products.unshift(product);

  saveProducts();
  clearForm();
  renderAll();
  showToast("Produto salvo e publicado na loja.");
}

function editProduct(id) {
  if (!isAdminUnlocked()) return;
  const product = products.find((item) => item.id === id);
  if (!product) return;

  els.productId.value = product.id;
  els.nameInput.value = product.name;
  els.priceInput.value = product.price;
  els.stockInput.value = product.stock;
  els.categoryInput.value = product.category;
  els.imageInput.value = product.image;
  els.descriptionInput.value = product.description;
  els.specInput.value = product.spec;
  els.nameInput.focus();
}

function deleteProduct(id) {
  if (!isAdminUnlocked()) return;
  const product = products.find((item) => item.id === id);
  if (!product) return;

  const confirmed = confirm(`Excluir "${product.name}" da loja?`);
  if (!confirmed) return;

  products = products.filter((item) => item.id !== id);
  cart = cart.filter((item) => item.id !== id);
  saveProducts();
  saveCart();
  renderAll();
  showToast("Produto removido.");
}

function clearForm() {
  els.productForm.reset();
  els.productId.value = "";
}

function resetProducts() {
  if (!isAdminUnlocked()) return;
  const confirmed = confirm("Restaurar produtos de exemplo? Produtos cadastrados agora serao substituidos.");
  if (!confirmed) return;

  products = starterProducts.map((product) => ({ ...product, id: crypto.randomUUID() }));
  cart = [];
  saveProducts();
  saveCart();
  clearForm();
  renderAll();
  showToast("Catalogo restaurado.");
}

function openCart() {
  els.cartDrawer.classList.add("open");
  els.cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  els.cartDrawer.classList.remove("open");
  els.cartDrawer.setAttribute("aria-hidden", "true");
}

function checkout() {
  if (!cart.length) {
    showToast("Adicione produtos antes de finalizar.");
    return;
  }

  cart.forEach((item) => {
    const product = products.find((current) => current.id === item.id);
    if (product) product.stock = Math.max(0, product.stock - item.qty);
  });
  cart = [];
  saveProducts();
  saveCart();
  renderAll();
  closeCart();
  showToast("Pedido criado! Checkout simulado concluido.");
}

function isAdminUnlocked() {
  return sessionStorage.getItem(adminSessionKey) === "true";
}

function loginAdmin(event) {
  event.preventDefault();
  if (els.adminPassword.value !== adminPassword) {
    showToast("Senha incorreta.");
    els.adminPassword.select();
    return;
  }

  sessionStorage.setItem(adminSessionKey, "true");
  els.adminPassword.value = "";
  showRoute();
  showToast("Admin liberado.");
}

function logoutAdmin() {
  sessionStorage.removeItem(adminSessionKey);
  clearForm();
  showRoute();
  showToast("Voce saiu do admin.");
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  setTimeout(() => els.toast.classList.remove("show"), 2200);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return replacements[char];
  });
}

function renderAll() {
  renderFilters();
  renderProducts();
  renderAdmin();
  renderCart();
}

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  const qtyButton = event.target.closest("[data-qty]");

  if (addButton) addToCart(addButton.dataset.add);
  if (editButton) editProduct(editButton.dataset.edit);
  if (deleteButton) deleteProduct(deleteButton.dataset.delete);
  if (qtyButton) updateQty(qtyButton.dataset.qty, Number(qtyButton.dataset.delta));
});

els.searchInput.addEventListener("input", renderProducts);
els.categoryFilter.addEventListener("change", renderProducts);
els.sortSelect.addEventListener("change", renderProducts);
els.adminLoginForm.addEventListener("submit", loginAdmin);
els.productForm.addEventListener("submit", submitProduct);
els.clearForm.addEventListener("click", clearForm);
els.resetProducts.addEventListener("click", resetProducts);
els.logoutAdmin.addEventListener("click", logoutAdmin);
els.openCart.addEventListener("click", openCart);
els.closeCart.addEventListener("click", closeCart);
els.cartDrawer.addEventListener("click", (event) => {
  if (event.target === els.cartDrawer) closeCart();
});
els.checkoutButton.addEventListener("click", checkout);
window.addEventListener("hashchange", showRoute);

showRoute();
renderAll();
