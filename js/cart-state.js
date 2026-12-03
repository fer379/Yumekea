(function () {
const STORAGE_KEY = 'yumekae-cart-v1';

// Estado y reglas comerciales locales; no conoce elementos ni estilos de la interfaz.
class CartState {
  constructor(catalog) {
    this.catalog = catalog;
    this.items = this.read();
  }

  read() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved.filter(item => this.isValid(item)) : [];
    } catch {
      return [];
    }
  }

  isValid(item) {
    const product = item && this.catalog[item.productId];
    const colors = product?.colors?.map(color => color.name) || [product?.color];
    return Boolean(product && product.sizes.includes(item.size) && colors.includes(item.color) && Number.isInteger(item.quantity) && item.quantity > 0);
  }

  persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      // El carrito sigue funcionando durante la sesión si el navegador bloquea el almacenamiento local.
    }
  }

  add(productId, size, colorOrQuantity = null, quantity = 1) {
    const product = this.catalog[productId];
    const availableColors = product?.colors?.map(option => option.name) || [product?.color];
    const legacyQuantity = Number.isInteger(colorOrQuantity);
    const selectedColor = legacyQuantity ? product?.color : (colorOrQuantity || product?.color);
    const selectedQuantity = legacyQuantity ? colorOrQuantity : quantity;
    if (!product || !product.sizes.includes(size) || !availableColors.includes(selectedColor) || !Number.isInteger(selectedQuantity) || selectedQuantity < 1) return false;
    const existing = this.items.find(item => item.productId === productId && item.size === size && item.color === selectedColor);
    const nextQuantity = (existing?.quantity || 0) + selectedQuantity;
    if (product.stock !== null && nextQuantity > product.stock) return false;
    if (existing) existing.quantity = nextQuantity;
    else this.items.push({ productId, size, color: selectedColor, quantity });
    this.persist();
    return true;
  }

  setQuantity(index, quantity) {
    const item = this.items[index];
    if (!item || !Number.isInteger(quantity)) return;
    const product = this.catalog[item.productId];
    if (quantity < 1) this.items.splice(index, 1);
    else item.quantity = product.stock === null ? quantity : Math.min(quantity, product.stock);
    this.persist();
  }

  remove(index) {
    if (!this.items[index]) return;
    this.items.splice(index, 1);
    this.persist();
  }

  get unitCount() { return this.items.reduce((sum, item) => sum + item.quantity, 0); }
  get subtotal() { return this.items.reduce((sum, item) => sum + this.catalog[item.productId].price * item.quantity, 0); }
}

window.YumekaeCartState = CartState;
})();
