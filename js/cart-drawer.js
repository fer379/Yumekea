(function () {
function createCartDrawer(cart, catalog, formatARS) {
  const drawer = document.querySelector('[data-cart-drawer]');
  const panel = drawer.querySelector('.cart-drawer__panel');
  const itemsElement = drawer.querySelector('[data-cart-items]');
  const openButton = document.querySelector('[data-cart-open]');
  const announcement = drawer.querySelector('[data-cart-announcement]');
  const featureFlags = window.YumekaeCartFeatures;
  const couponControls = drawer.querySelector('.cart-drawer__coupon-controls');
  couponControls.querySelector('input').disabled = !featureFlags.couponsEnabled;
  couponControls.querySelector('button').disabled = !featureFlags.couponsEnabled;
  drawer.querySelector('.cart-drawer__checkout').disabled = !featureFlags.checkoutEnabled;
  let previousFocus = null;
  let previousScrollY = 0;
  drawer.inert = true;

  const render = () => {
    const count = cart.unitCount;
    document.querySelector('[data-cart-count]').textContent = String(count);
    document.querySelector('[data-cart-count]').setAttribute('aria-label', `${count} unidades en el carrito`);
    openButton.setAttribute('aria-label', `Abrir carrito, ${count} ${count === 1 ? 'unidad' : 'unidades'}`);
    drawer.querySelector('[data-cart-header-count]').textContent = `(${count})`;
    itemsElement.replaceChildren();

    if (!cart.items.length) {
      const empty = document.createElement('div');
      empty.className = 'cart-drawer__empty';
      empty.innerHTML = '<span aria-hidden="true">夢</span><p>Tu carrito está esperando su primera pieza.</p><button type="button" data-cart-browse>Explorar colección</button>';
      itemsElement.append(empty);
    } else {
      cart.items.forEach((item, index) => {
        const product = catalog[item.productId];
        const row = document.createElement('article');
        row.className = 'cart-item';
        row.innerHTML = `
          <div class="cart-item__image ${product.cardImage}" role="img" aria-label="${product.name}" ></div>
          <div class="cart-item__details">
            <div class="cart-item__topline"><h3 class="cart-item__name">${product.name}</h3><button class="cart-item__remove" type="button" data-cart-remove="${index}" aria-label="Eliminar ${product.name}" title="Eliminar">×</button></div>
            <p class="cart-item__variant">Talle ${item.size} <span aria-hidden="true">·</span> ${item.color}</p>
            <p class="cart-item__unit-price">${formatARS(product.price)} <span>/ unidad</span></p>
            <div class="cart-item__bottomline">
              <div class="cart-item__quantity" aria-label="Cantidad de ${product.name}">
                <button type="button" data-cart-quantity="${index}" data-delta="-1" aria-label="Disminuir cantidad" ${item.quantity <= 1 ? 'disabled' : ''}>−</button>
                <span>${item.quantity}</span>
                <button type="button" data-cart-quantity="${index}" data-delta="1" aria-label="Aumentar cantidad">+</button>
              </div>
              <strong class="cart-item__subtotal">${formatARS(product.price * item.quantity)}</strong>
            </div>
          </div>`;
        itemsElement.append(row);
      });
    }

    drawer.querySelector('[data-cart-subtotal]').textContent = formatARS(cart.subtotal);
    drawer.querySelector('[data-cart-total]').textContent = formatARS(cart.subtotal);
  };

  const open = () => {
    previousFocus = document.activeElement;
    previousScrollY = window.scrollY;
    document.body.style.setProperty('--cart-scroll-lock-top', `-${previousScrollY}px`);
    drawer.inert = false;
    drawer.classList.add('cart-drawer--open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-is-open');
    panel.focus();
  };
  const close = () => {
    if (!drawer.classList.contains('cart-drawer--open')) return;
    drawer.classList.remove('cart-drawer--open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-is-open');
    drawer.inert = true;
    document.body.style.removeProperty('--cart-scroll-lock-top');
    window.scrollTo(0, previousScrollY);
    previousFocus?.focus();
  };
  const announce = message => { announcement.textContent = message; };

  openButton.addEventListener('click', open);
  drawer.addEventListener('click', event => {
    if (event.target.closest('[data-cart-close]')) close();
    if (event.target.closest('[data-cart-browse]')) {
      close();
      document.querySelector('#collection').scrollIntoView({ behavior: 'smooth' });
    }
    const removeButton = event.target.closest('[data-cart-remove]');
    if (removeButton) { cart.remove(Number(removeButton.dataset.cartRemove)); render(); }
    const quantityButton = event.target.closest('[data-cart-quantity]');
    if (quantityButton) {
      const index = Number(quantityButton.dataset.cartQuantity);
      cart.setQuantity(index, cart.items[index].quantity + Number(quantityButton.dataset.delta));
      render();
    }
  });
  document.addEventListener('keydown', event => {
    if (!drawer.classList.contains('cart-drawer--open')) return;
    if (event.key === 'Escape') close();
    if (event.key === 'Tab') {
      const focusable = [...panel.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')];
      if (!focusable.length) { event.preventDefault(); panel.focus(); return; }
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  render();
  return { open, close, render, announce };
}

window.createYumekaeCartDrawer = createCartDrawer;
})();
