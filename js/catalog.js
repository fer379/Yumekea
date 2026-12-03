(function () {
// Catálogo local compartido por las tarjetas, la ficha y el carrito.
// Los identificadores y el contrato de variante pueden conectarse a Tiendanube más adelante.
const basicShirtSizeChart = [
  { size: '2', 'Largo prenda': 72, Sisa: 54, 'Largo manga': 22, Cintura: 57 },
  { size: '3', 'Largo prenda': 73, Sisa: 57, 'Largo manga': 23, Cintura: 58 },
  { size: '4', 'Largo prenda': 76, Sisa: 59, 'Largo manga': 25, Cintura: 59 },
  { size: '5', 'Largo prenda': 79, Sisa: 63, 'Largo manga': 27, Cintura: 63 }
];

const products = {
  samurai: { id: 'samurai', name: 'SAMURAI SOUL', image: 'product-dialog__image--samurai', cardImage: 'product-card__image--samurai', description: 'Remera negra con arte inspirado en el espíritu samurái y los cerezos en flor.', price: 36000, color: 'Negro', colors: [{ name: 'Negro', value: '#080608' }], sizes: ['S', 'M', 'L', 'XL', 'XXL'], sizeChartTitle: 'Remera básica hombre manga corta', sizeChart: basicShirtSizeChart, stock: null },
  kitsune: { id: 'kitsune', name: 'KITSUNE SPIRIT', image: 'product-dialog__image--kitsune', cardImage: 'product-card__image--kitsune', description: 'Remera negra con una ilustración de kitsune, símbolo de misterio y transformación.', price: 36000, color: 'Negro', colors: [{ name: 'Negro', value: '#080608' }], sizes: ['S', 'M', 'L', 'XL', 'XXL'], sizeChartTitle: 'Remera básica hombre manga corta', sizeChart: basicShirtSizeChart, stock: null },
  dragon: { id: 'dragon', name: 'DRAGON BLOOD', image: 'product-dialog__image--dragon', cardImage: 'product-card__image--dragon', description: 'Remera negra con un dragón japonés entre flores de cerezo.', price: 36000, color: 'Negro', colors: [{ name: 'Negro', value: '#080608' }], sizes: ['S', 'M', 'L', 'XL', 'XXL'], sizeChartTitle: 'Remera básica hombre manga corta', sizeChart: basicShirtSizeChart, stock: null },
  neko: { id: 'neko', name: 'NEKO LEGEND', image: 'product-dialog__image--neko', cardImage: 'product-card__image--neko', description: 'Remera negra con un gato bajo la luna, junto a un torii y cerezos.', price: 36000, color: 'Negro', colors: [{ name: 'Negro', value: '#080608' }], sizes: ['S', 'M', 'L', 'XL', 'XXL'], sizeChartTitle: 'Remera básica hombre manga corta', sizeChart: basicShirtSizeChart, stock: null }
};

const formatARS = amount => new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0
}).format(amount);

window.YumekaeCatalog = { products, formatARS };
window.YumekaeCartFeatures = Object.freeze({ couponsEnabled: false, checkoutEnabled: false });
})();
