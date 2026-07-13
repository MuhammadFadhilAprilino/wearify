import { useMemo, useRef, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { formatDate, formatRupiah } from '../utils/formatters.js';
import { getProductVariants, getTotalStock, getVariantStock } from '../utils/inventory.js';

const knownColors = {
  beige: '#d9c4aa',
  cream: '#f3ead8',
  hitam: '#242424',
  putih: '#ffffff',
  sage: '#a8b5a2',
  navy: '#26334a',
  biru: '#87a8c7',
  merah: '#b85c5c',
  hijau: '#71866c',
  mocca: '#8a6f55',
  tan: '#b99a74',
  abu: '#9b9792',
  gray: '#9b9792',
  grey: '#9b9792',
};

function getColorValue(name) {
  const normalized = name.toLowerCase();
  const match = Object.entries(knownColors).find(([key]) => normalized.includes(key));
  return match?.[1] || '#dccbb8';
}

export default function POSPage({ products, categories, onCheckout, session, notify, store }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [gender, setGender] = useState('Semua');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [cashPaid, setCashPaid] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [confirmPayment, setConfirmPayment] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState({ color: '', size: '' });
  const searchRef = useRef(null);

  const activeCategories = categories.filter((item) => item.active);
  const activeCategoryNames = new Set(activeCategories.map((item) => item.name));
  const activeProducts = products.filter((product) => product.active && activeCategoryNames.has(product.category));
  const filteredProducts = useMemo(() => activeProducts.filter((product) => {
    const matchSearch = `${product.name} ${product.sku}`.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'Semua' || product.category === category;
    const matchGender = gender === 'Semua' || product.gender === gender;
    return matchSearch && matchCategory && matchGender;
  }), [activeProducts, search, category, gender]);

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const change = paymentMethod === 'Tunai' ? Number(cashPaid || 0) - total : 0;
  const hasStockIssue = cart.some((item) => item.qty > item.variantStock);
  const canPay = cart.length > 0
    && total > 0
    && (paymentMethod !== 'Tunai' || Number(cashPaid) >= total)
    && !hasStockIssue;

  function openVariantPicker(product) {
    if (getTotalStock(product) <= 0) return;
    setSelectedProduct(product);
    setSelectedVariant({
      color: product.colors?.length === 1 ? product.colors[0] : '',
      size: product.sizes?.length === 1 ? product.sizes[0] : '',
    });
  }

  function addToCart() {
    const product = selectedProduct;
    if (!product || !selectedVariant.color || !selectedVariant.size) {
      notify('Pilih warna dan ukuran produk terlebih dahulu.', 'error');
      return;
    }

    const cartKey = `${product.id}-${selectedVariant.color}-${selectedVariant.size}`;
    const variantStock = getVariantStock(product, selectedVariant.color, selectedVariant.size);
    if (variantStock <= 0) {
      notify('Varian yang dipilih sedang habis.', 'warning');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        if (existing.qty >= variantStock) {
          notify('Qty tidak boleh melebihi stok varian.', 'warning');
          return prev;
        }
        return prev.map((item) => item.cartKey === cartKey ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, {
        ...product,
        cartKey,
        selectedColor: selectedVariant.color,
        selectedSize: selectedVariant.size,
        variantStock,
        qty: 1,
      }];
    });
    setSelectedProduct(null);
  }

  function updateQty(cartKey, value) {
    setCart((prev) => prev.map((item) => {
      if (item.cartKey !== cartKey) return item;
      return { ...item, qty: Math.max(1, Math.min(Number(value || 1), item.variantStock)) };
    }));
  }

  function removeItem(cartKey) {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }

  function requestCheckoutConfirmation() {
    if (isSubmitting) return;
    if (!canPay) {
      notify('Periksa keranjang, stok, atau uang bayar terlebih dahulu.', 'error');
      return;
    }
    setConfirmPayment(true);
  }

  async function handleCheckout() {
    if (isSubmitting) return;
    setConfirmPayment(false);
    setIsSubmitting(true);
    try {
      const invoice = await onCheckout({ cart, paymentMethod, cashPaid: Number(cashPaid || 0), cashier: session.name });
      setSuccess({ invoice, cart, total, paymentMethod, cashPaid: Number(cashPaid || 0), cashier: session.name });
      notify('Transaksi berhasil diproses.', 'success');
    } catch (error) {
      notify(error.message || 'Transaksi gagal diproses.', 'error');
      setIsSubmitting(false);
    }
  }

  function newTransaction() {
    setCart([]);
    setCashPaid('');
    setSuccess(null);
    setIsSubmitting(false);
    setTimeout(() => searchRef.current?.focus(), 50);
  }

  return (
    <>
      <div className="pos-layout">
        <section className="card pos-products">
          <div className="toolbar sticky-toolbar">
            <input ref={searchRef} autoFocus placeholder="Cari produk / SKU" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Semua</option>
              {activeCategories.map((item) => <option key={item.id}>{item.name}</option>)}
            </select>
            <select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option>Semua</option>
              <option>Pria</option>
              <option>Wanita</option>
            </select>
          </div>
          <div className="product-grid">
            {filteredProducts.map((product) => (
              (() => {
                const hasLowVariant = getProductVariants(product).some((variant) => variant.stock <= variant.minStock);
                return (
              <button
                key={product.id}
                className={`pos-product-card ${getTotalStock(product) === 0 ? 'disabled' : ''}`}
                onClick={() => openVariantPicker(product)}
                disabled={getTotalStock(product) === 0}
              >
                {product.image
                  ? <img className="pos-product-image" src={product.image} alt={product.name} />
                  : <div className="product-thumb large">Produk</div>}
                <strong>{product.name}</strong>
                <span>{product.gender} · {product.category}</span>
                <small className="product-variants">{product.colors?.join(', ')} · {product.sizes?.join(', ')}</small>
                <span>{formatRupiah(product.price)}</span>
                <Badge variant={hasLowVariant ? 'warning' : 'success'}>Total stok {getTotalStock(product)}</Badge>
              </button>
                );
              })()
            ))}
          </div>
        </section>

        <aside className="card cart-panel">
          <div className="section-header">
            <div><h3>Keranjang</h3><p>{cart.length} varian dipilih</p></div>
          </div>
          <div className="cart-list">
            {cart.length === 0 ? (
              <div className="empty-cart">Klik produk, lalu pilih warna dan ukuran.</div>
            ) : cart.map((item) => (
              <div className="cart-item" key={item.cartKey}>
                <div>
                  <strong>{item.name}</strong>
                  <span className="cart-variant">{item.selectedColor} · Ukuran {item.selectedSize}</span>
                  <span>{formatRupiah(item.price)} / pcs</span>
                </div>
                <input type="number" min="1" value={item.qty} onChange={(e) => updateQty(item.cartKey, e.target.value)} />
                <b>{formatRupiah(item.price * item.qty)}</b>
                <button className="remove-btn" onClick={() => removeItem(item.cartKey)}>×</button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="checkout-total"><span>Total</span><strong>{formatRupiah(total)}</strong></div>
            <label>Metode Pembayaran</label>
            <div className="payment-grid">
              {['Tunai', 'Transfer', 'QRIS'].map((method) => (
                <button key={method} className={paymentMethod === method ? 'active' : ''} onClick={() => setPaymentMethod(method)}>{method}</button>
              ))}
            </div>
            {paymentMethod === 'Tunai' && (
              <>
                <label>Uang Dibayar</label>
                <input type="number" value={cashPaid} onChange={(e) => setCashPaid(e.target.value)} placeholder="0" />
                <div className="checkout-total small"><span>Kembalian</span><strong className={change < 0 ? 'danger-text' : ''}>{formatRupiah(Math.max(change, 0))}</strong></div>
              </>
            )}
            <Button size="lg" className="pay-button" loading={isSubmitting} disabled={!canPay || isSubmitting} onClick={requestCheckoutConfirmation}>
              {isSubmitting ? 'Memproses...' : 'BAYAR'}
            </Button>
          </div>
        </aside>
      </div>

      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct ? `Pilih Varian ${selectedProduct.name}` : 'Pilih Varian'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedProduct(null)}>Batal</Button>
            <Button onClick={addToCart} disabled={!selectedVariant.color || !selectedVariant.size}>Tambah ke Keranjang</Button>
          </>
        }
      >
        {selectedProduct && (
          <div className="variant-picker">
            <div className="variant-product-summary">
              {selectedProduct.image
                ? <img src={selectedProduct.image} alt={selectedProduct.name} />
                : <div className="product-image-placeholder">Produk</div>}
              <div>
                <strong>{selectedProduct.name}</strong>
                <span>
                  {formatRupiah(selectedProduct.price)} · Stok varian {selectedVariant.color && selectedVariant.size
                    ? getVariantStock(selectedProduct, selectedVariant.color, selectedVariant.size)
                    : '-'}
                </span>
              </div>
            </div>
            <div>
              <p className="variant-label">Warna: <strong>{selectedVariant.color || 'Pilih warna'}</strong></p>
              <div className="variant-options color-options">
                {selectedProduct.colors?.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className={selectedVariant.color === color ? 'active' : ''}
                    disabled={!selectedProduct.sizes.some((size) => getVariantStock(selectedProduct, color, size) > 0)}
                    onClick={() => setSelectedVariant({ ...selectedVariant, color, size: '' })}
                  >
                    <span className="color-swatch" style={{ background: getColorValue(color) }} />
                    {color}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="variant-label">Ukuran: <strong>{selectedProduct.gender} {selectedVariant.size || 'Pilih ukuran'}</strong></p>
              <div className="variant-options size-options">
                {selectedProduct.sizes?.map((size) => (
                  <button
                    type="button"
                    key={size}
                    className={selectedVariant.size === size ? 'active' : ''}
                    disabled={!selectedVariant.color || getVariantStock(selectedProduct, selectedVariant.color, size) <= 0}
                    onClick={() => setSelectedVariant({ ...selectedVariant, size })}
                  >
                    {size}
                    {selectedVariant.color && <small>{getVariantStock(selectedProduct, selectedVariant.color, size)}</small>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={confirmPayment}
        title="Konfirmasi Pembayaran"
        description={`Proses pembayaran ${paymentMethod} senilai ${formatRupiah(total)}${paymentMethod === 'Tunai' ? ` dengan uang bayar ${formatRupiah(Number(cashPaid || 0))}` : ''}?`}
        confirmLabel="Ya, proses pembayaran"
        confirmVariant="primary"
        onCancel={() => setConfirmPayment(false)}
        onConfirm={handleCheckout}
      />

      <Modal
        isOpen={Boolean(success)}
        onClose={newTransaction}
        title="Transaksi Berhasil!"
        footer={
          <>
            <Button variant="secondary" onClick={() => window.print()}>Cetak Invoice</Button>
            <Button onClick={newTransaction}>Transaksi Baru</Button>
          </>
        }
      >
        {success && (
          <div>
            <div className="success-box">Nomor invoice: <strong>{success.invoice}</strong></div>
            <div className="checkout-total"><span>Total</span><strong>{formatRupiah(success.total)}</strong></div>
            <p className="muted-text">Metode bayar: {success.paymentMethod}</p>
          </div>
        )}
      </Modal>

      {success && (
        <div className="print-area">
          <h1>{store.name}</h1>
          <p>{store.address}</p><p>{store.phone}</p><hr />
          <p>Invoice: {success.invoice}</p>
          <p>Tanggal: {formatDate(new Date())}</p>
          <p>Kasir: {success.cashier}</p>
          <table><tbody>
            {success.cart.map((item) => (
              <tr key={item.cartKey}>
                <td>{item.name}<br /><small>{item.selectedColor} / {item.selectedSize}</small></td>
                <td>{item.qty} x {formatRupiah(item.price)}</td>
                <td>{formatRupiah(item.price * item.qty)}</td>
              </tr>
            ))}
          </tbody></table>
          <hr /><h2>Total: {formatRupiah(success.total)}</h2>
          <p>Metode: {success.paymentMethod}</p>
          <p>Terima kasih atas kunjungan Anda</p>
        </div>
      )}
    </>
  );
}
