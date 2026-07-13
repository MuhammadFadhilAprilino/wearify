import { useMemo, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import { formatDate } from '../utils/formatters.js';
import { getVariantStock } from '../utils/inventory.js';

export default function StockInPage({ products, history, onSave, session, notify }) {
  const firstProduct = products[0];
  const [form, setForm] = useState({
    category: firstProduct?.category || '',
    productId: firstProduct?.id || '',
    color: firstProduct?.colors?.[0] || '',
    size: firstProduct?.sizes?.[0] || '',
    qty: 1,
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });
  const categories = [...new Set(products.map((product) => product.category))];
  const categoryProducts = products.filter((product) => product.category === form.category);
  const selectedProduct = useMemo(
    () => products.find((item) => item.id === Number(form.productId)),
    [products, form.productId],
  );

  function selectProduct(productId, category = form.category) {
    const product = products.find((item) => item.id === Number(productId));
    setForm((current) => ({
      ...current,
      category,
      productId: product?.id || '',
      color: product?.colors?.[0] || '',
      size: product?.sizes?.[0] || '',
    }));
  }

  function save() {
    if (!selectedProduct || !form.color || !form.size || Number(form.qty) <= 0) {
      notify('Pilih produk, warna, ukuran, dan qty masuk dengan benar.', 'error');
      return;
    }
    onSave({
      ...form,
      productId: selectedProduct.id,
      qty: Number(form.qty),
      productName: selectedProduct.name,
      currentStock: getVariantStock(selectedProduct, form.color, form.size),
      admin: session.name,
    });
    notify('Barang masuk berhasil disimpan.', 'success');
    setForm({ ...form, qty: 1, note: '' });
  }

  return (
    <div className="content-two-col align-start">
      <div className="card">
        <div className="section-header"><div><h3>Input Barang Masuk</h3><p>Tambahkan stok ke varian produk yang dipilih.</p></div></div>
        <div className="form-stack">
          <label>Kategori
            <select value={form.category} onChange={(event) => {
              const nextCategory = event.target.value;
              selectProduct(products.find((product) => product.category === nextCategory)?.id, nextCategory);
            }}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>Produk
            <select value={form.productId} onChange={(event) => selectProduct(event.target.value)}>
              {categoryProducts.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
            </select>
          </label>
          <div className="form-grid two">
            <label>Warna
              <select value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })}>
                {selectedProduct?.colors?.map((color) => <option key={color}>{color}</option>)}
              </select>
            </label>
            <label>Ukuran
              <select value={form.size} onChange={(event) => setForm({ ...form, size: event.target.value })}>
                {selectedProduct?.sizes?.map((size) => <option key={size}>{size}</option>)}
              </select>
            </label>
          </div>
          <p className="muted-text">Stok varian saat ini: <strong>{selectedProduct ? getVariantStock(selectedProduct, form.color, form.size) : 0}</strong></p>
          <label>Qty Masuk<input type="number" min="1" value={form.qty} onChange={(event) => setForm({ ...form, qty: event.target.value })} /></label>
          <label>Tanggal<input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
          <label>Catatan<textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Opsional" /></label>
          <Button onClick={save}>Simpan Barang Masuk</Button>
        </div>
      </div>
      <div className="card">
        <div className="section-header"><div><h3>Riwayat Barang Masuk</h3><p>Log varian stok yang pernah ditambahkan.</p></div></div>
        <DataTable
          columns={[
            { key: 'batchNo', label: 'No. Batch' },
            { key: 'date', label: 'Tanggal', render: (row) => formatDate(row.date) },
            { key: 'productName', label: 'Produk' },
            { key: 'color', label: 'Warna' },
            { key: 'size', label: 'Ukuran' },
            { key: 'qty', label: 'Qty Masuk' },
            { key: 'admin', label: 'Admin' },
            { key: 'note', label: 'Catatan' },
          ]}
          data={history}
        />
      </div>
    </div>
  );
}
