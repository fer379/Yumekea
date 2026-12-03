(function () {
const { products, formatARS } = window.YumekaeCatalog;
const CartState = window.YumekaeCartState;
const createCartDrawer = window.createYumekaeCartDrawer;

const carousel = document.querySelector('[data-carousel-track]');
document.querySelector('.product-carousel__control--previous').addEventListener('click', () => carousel.scrollBy({ left: -carousel.clientWidth * 0.8, behavior: 'smooth' }));
document.querySelector('.product-carousel__control--next').addEventListener('click', () => carousel.scrollBy({ left: carousel.clientWidth * 0.8, behavior: 'smooth' }));

const cart = new CartState(products);
const cartDrawer = createCartDrawer(cart, products, formatARS);
let activeProductId = null;
let selectedColor = null;

Object.values(products).forEach(product => {
  const cardPrice = document.querySelector(`[data-product-price="${product.id}"]`);
  if (cardPrice) cardPrice.textContent = formatARS(product.price);
});

const productDialog = document.querySelector('.product-dialog');
const dialogImage = document.querySelector('.product-dialog__image');
const sizeOptions = document.querySelector('[data-size-options]');
const colorPicker = document.querySelector('.product-dialog__color-picker');
const sizeGuideToggle = document.querySelector('[data-size-guide]');
const sizeGuidePanel = document.querySelector('[data-size-guide-panel]');
const carePanel = document.querySelector('[data-product-care]');
const addButton = document.querySelector('[data-cart-add]');
const feedback = document.querySelector('[data-cart-feedback]');
const desktopQuery = window.matchMedia('(min-width: 768px)');

desktopQuery.addEventListener('change', () => {
  if (productDialog.open) carePanel.open = desktopQuery.matches;
});

function renderSizeOptions(product) {
  sizeOptions.replaceChildren();
  product.sizes.forEach(size => {
    const button = document.createElement('button');
    button.className = 'product-dialog__size';
    button.type = 'button';
    button.dataset.size = size;
    button.textContent = size;
    button.setAttribute('aria-pressed', 'false');
    sizeOptions.append(button);
  });
}

function renderColors(product) {
  colorPicker.querySelectorAll('.product-dialog__swatch').forEach(swatch => swatch.remove());
  const colors = product.colors || [{ name: product.color, value: '#080608' }];
  selectedColor = colors.length === 1 ? colors[0].name : null;
  document.querySelector('[data-selected-color]').textContent = selectedColor || 'Elegí un color';

  colors.forEach(color => {
    const button = document.createElement('button');
    button.className = 'product-dialog__swatch';
    button.type = 'button';
    button.style.setProperty('--swatch-color', color.value || '#080608');
    button.setAttribute('aria-label', color.name);
    button.setAttribute('aria-pressed', String(color.name === selectedColor));
    button.dataset.color = color.name;
    colorPicker.append(button);
  });
}

function renderSizeChart(product) {
  sizeGuidePanel.replaceChildren();
  if (!product.sizeChart?.length) {
    const message = document.createElement('p');
    message.textContent = 'Tabla de talles próximamente.';
    sizeGuidePanel.append(message);
    return;
  }

  const table = document.createElement('table');
  table.className = 'product-dialog__size-table';
  if (product.sizeChartTitle) {
    const caption = table.createCaption();
    caption.textContent = product.sizeChartTitle;
  }
  const headers = ['Talle', ...Object.keys(product.sizeChart[0]).filter(key => key !== 'size')];
  const thead = table.createTHead();
  const headingRow = thead.insertRow();
  headers.forEach(header => {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = header === 'Talle' ? header : `${header} (cm)`;
    headingRow.append(cell);
  });
  const tbody = table.createTBody();
  product.sizeChart.forEach(measurement => {
    const row = tbody.insertRow();
    [measurement.size, ...Object.entries(measurement).filter(([key]) => key !== 'size').map(([, value]) => value)].forEach(value => {
      const cell = row.insertCell();
      cell.textContent = value;
    });
  });
  sizeGuidePanel.append(table);
}

document.querySelectorAll('.product-card__info, .product-card__image').forEach(button => {
  button.addEventListener('click', () => {
    activeProductId = button.dataset.product;
    const product = products[activeProductId];
    if (!product) return;

    document.querySelector('#dialog-product-name').textContent = product.name;
    document.querySelector('[data-dialog-price]').textContent = formatARS(product.price);
    dialogImage.className = `product-dialog__image ${product.image}`;
    dialogImage.setAttribute('aria-label', `Diseño ${product.name}`);
    renderSizeOptions(product);
    renderColors(product);
    renderSizeChart(product);
    sizeGuideToggle.setAttribute('aria-expanded', 'false');
    sizeGuidePanel.hidden = true;
    carePanel.open = desktopQuery.matches;
    feedback.textContent = '';
    addButton.disabled = false;
    productDialog.showModal();
  });
});

sizeOptions.addEventListener('click', event => {
  const button = event.target.closest('[data-size]');
  if (!button) return;
  sizeOptions.querySelectorAll('[data-size]').forEach(option => {
    option.setAttribute('aria-pressed', String(option === button));
  });
});

colorPicker.addEventListener('click', event => {
  const button = event.target.closest('[data-color]');
  if (!button) return;
  selectedColor = button.dataset.color;
  document.querySelector('[data-selected-color]').textContent = selectedColor;
  colorPicker.querySelectorAll('[data-color]').forEach(swatch => {
    swatch.setAttribute('aria-pressed', String(swatch === button));
  });
});

sizeGuideToggle.addEventListener('click', () => {
  const expanded = sizeGuideToggle.getAttribute('aria-expanded') !== 'true';
  sizeGuideToggle.setAttribute('aria-expanded', String(expanded));
  sizeGuidePanel.hidden = !expanded;
});

addButton.addEventListener('click', () => {
  const selectedSize = sizeOptions.querySelector('[data-size][aria-pressed="true"]');
  if (!selectedSize) {
    feedback.textContent = 'Elegí un talle para agregar este producto.';
    sizeOptions.querySelector('[data-size]')?.focus();
    return;
  }
  if (!selectedColor) {
    feedback.textContent = 'Elegí un color para agregar este producto.';
    colorPicker.querySelector('[data-color]')?.focus();
    return;
  }

  addButton.disabled = true;
  const product = products[activeProductId];
  const added = cart.add(activeProductId, selectedSize.dataset.size, selectedColor);
  if (!added) {
    feedback.textContent = 'No se pudo agregar esta variante.';
    addButton.disabled = false;
    return;
  }

  cartDrawer.render();
  cartDrawer.announce(`${product.name}, talle ${selectedSize.dataset.size}, color ${selectedColor}, agregado al carrito.`);
  productDialog.close();
  cartDrawer.open();
});

document.querySelector('.product-dialog__close').addEventListener('click', () => productDialog.close());
productDialog.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    productDialog.close();
  }
});
productDialog.addEventListener('click', event => {
  if (event.target === productDialog) productDialog.close();
});
})();
