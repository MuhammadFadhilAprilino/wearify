import { useMemo, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Modal from '../components/ui/Modal.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { formatRupiah, generateSKU } from '../utils/formatters.js';
import { productSizeOptions } from '../constants/productOptions.js';
import { buildVariantStocks, getProductVariants, getTotalStock, getVariantKey } from '../utils/inventory.js';

const blankForm = {
  name: '',
  sku: '',
  category: 'Atasan',
  gender: 'Pria',
  colors: [],
  sizes: [],
  variantStocks: {},
  price: 0,
  stock: 0,
  minStock: 0,
  active: true,
  image: '',
};

export default function ProductsPage({ products, categories, onSave, onToggle, notify }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [gender, setGender] = useState('Semua');
  const [status, setStatus] = useState('Semua');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [colorInput, setColorInput] = useState('');
  const [confirm, setConfirm] = useState(null);
  const activeCategories = categories.filter((item) => item.active);

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const keyword = `${product.name} ${product.sku}`.toLowerCase();
      const matchSearch = keyword.includes(search.toLowerCase());
      const matchCategory = category === 'Semua' || product.category === category;
      const matchGender = gender === 'Semua' || product.gender === gender;
      const matchStatus = status === 'Semua' || (status === 'Aktif' ? product.active : !product.active);
      return matchSearch && matchCategory && matchGender && matchStatus;
    });
  }, [products, search, category, gender, status]);

  function openAdd() {
    const firstCategory = activeCategories[0] || categories[0];
    setForm({
      ...blankForm,
      sku: generateSKU('produk'),
      category: firstCategory?.name || '',
      gender: 'Pria',
      colors: [],
      sizes: [],
    });
    setColorInput('');
    setModal('add');
  }

  function openEdit(product) {
    setForm({
      ...product,
      colors: product.colors || [],
      sizes: product.sizes || [],
      variantStocks: buildVariantStocks(product.colors, product.sizes, product.variantStocks, product.stock),
    });
    setColorInput('');
    setModal('edit');
  }

  function saveProduct() {
    const pendingColors = colorInput.split(',').map((color) => color.trim()).filter(Boolean);
    const colors = [...new Set([...form.colors, ...pendingColors])];
    if (!form.name || !form.sku || Number(form.price) <= 0 || colors.length === 0 || form.sizes.length === 0) {
      notify('Lengkapi nama, SKU, harga, warna, dan ukuran produk.', 'error');
      return;
    }
    const variantStocks = buildVariantStocks(colors, form.sizes, form.variantStocks);
    onSave({
      ...form,
      colors,
      variantStocks,
      stock: Object.values(variantStocks).reduce((sum, stock) => sum + Number(stock || 0), 0),
      price: Number(form.price),
      minStock: Number(form.minStock),
    });
    setModal(null);
    notify('Produk berhasil disimpan.', 'success');
  }

  function toggleOption(field, option) {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(option)
        ? current[field].filter((value) => value !== option)
        : [...current[field], option],
    }));
  }

  function updateVariantStock(color, size, value) {
    const key = getVariantKey(color, size);
    setForm((current) => ({
      ...current,
      variantStocks: { ...current.variantStocks, [key]: Math.max(0, Number(value || 0)) },
    }));
  }

  function addColors() {
    const nextColors = colorInput
      .split(',')
      .map((color) => color.trim())
      .filter(Boolean);
    if (nextColors.length === 0) return;

    setForm((current) => ({
      ...current,
      colors: [...new Set([...current.colors, ...nextColors])],
    }));
    setColorInput('');
  }

  function removeColor(color) {
    setForm((current) => ({
      ...current,
      colors: current.colors.filter((item) => item !== color),
    }));
  }

  function selectImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('File foto harus berupa gambar.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify('Ukuran foto maksimal 2 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, image: reader.result }));
    reader.readAsDataURL(file);
  }

  const columns = [
    {
      key: 'image',
      label: 'Foto',
      render: (row) => row.image
        ? <img className="product-image-thumb" src={row.image} alt={row.name} />
        : <div className="product-image-placeholder">Foto</div>,
    },
    { key: 'sku', label: 'SKU' },
    { key: 'name', label: 'Nama Produk' },
    { key: 'gender', label: 'Gender' },
    { key: 'category', label: 'Kategori' },
    { key: 'colors', label: 'Warna', render: (row) => row.colors?.join(', ') || '-' },
    { key: 'sizes', label: 'Ukuran', render: (row) => row.sizes?.join(', ') || '-' },
    { key: 'price', label: 'Harga', render: (row) => formatRupiah(row.price) },
    {
      key: 'stock',
      label: 'Total Stok',
      render: (row) => {
        const lowVariants = getProductVariants(row).filter((variant) => variant.stock <= variant.minStock).length;
        return (
          <div>
            <strong className={lowVariants ? 'stock-low' : ''}>{getTotalStock(row)}</strong>
            {lowVariants > 0 && <small className="warning-text">{lowVariants} varian hampir habis</small>}
          </div>
        );
      },
    },
    { key: 'minStock', label: 'Min. Stok' },
    { key: 'active', label: 'Status', render: (row) => <Badge variant={row.active ? 'success' : 'neutral'}>{row.active ? 'Aktif' : 'Nonaktif'}</Badge> },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="table-actions">
          <Button variant="secondary" size="sm" onClick={() => openEdit(row)}>Edit</Button>
          <Button variant={row.active ? 'danger' : 'primary'} size="sm" onClick={() => setConfirm(row)}>
            {row.active ? 'Nonaktifkan' : 'Aktifkan'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="card">
        <div className="toolbar">
          <input placeholder="Cari produk / SKU" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>Semua</option>
            {categories.map((item) => <option key={item.id} value={item.name}>{item.name}{item.active ? '' : ' (Nonaktif)'}</option>)}
          </select>
          <select value={gender} onChange={(event) => setGender(event.target.value)}>
            <option>Semua</option>
            <option>Pria</option>
            <option>Wanita</option>
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option>Semua</option>
            <option>Aktif</option>
            <option>Nonaktif</option>
          </select>
          <Button className="toolbar-right" onClick={openAdd}>+ Tambah Produk</Button>
        </div>
        <DataTable columns={columns} data={filtered} emptyMessage="Produk tidak ditemukan." />
      </div>

      <Modal
        isOpen={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal === 'edit' ? 'Edit Produk' : 'Tambah Produk'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>Batal</Button>
            <Button onClick={saveProduct}>Simpan</Button>
          </>
        }
      >
        <div className="form-grid two">
          <label className="product-image-field">Foto Produk
            <input type="file" accept="image/*" onChange={selectImage} />
            {form.image && (
              <div className="product-image-preview-wrap">
                <img className="product-image-preview" src={form.image} alt="Preview produk" />
                <Button type="button" size="sm" variant="danger" onClick={() => setForm({ ...form, image: '' })}>Hapus Foto</Button>
              </div>
            )}
            <small>Maksimal 2 MB. Format JPG, PNG, atau WebP.</small>
          </label>
          <label>Nama Produk<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>SKU<input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></label>
          <label>Kategori
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories
                .filter((item) => item.active || item.name === form.category)
                .map((item) => <option key={item.id} value={item.name}>{item.name}{item.active ? '' : ' (Nonaktif)'}</option>)}
            </select>
          </label>
          <label>Gender
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option>Pria</option>
              <option>Wanita</option>
            </select>
          </label>
          <label className="product-option-field">Warna
            <div className="manual-option-input">
              <input
                value={colorInput}
                onChange={(e) => setColorInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addColors();
                  }
                }}
                placeholder="Contoh: Beige, Hitam, Sage"
              />
              <Button type="button" variant="secondary" onClick={addColors}>Tambah</Button>
            </div>
            <small>Tulis satu atau beberapa warna, pisahkan dengan koma.</small>
            <div className="option-chip-list">
              {form.colors.map((color) => (
                <button type="button" className="option-chip" key={color} onClick={() => removeColor(color)}>
                  {color}<span>×</span>
                </button>
              ))}
            </div>
          </label>
          <label className="product-option-field">Ukuran
            <div className="option-check-grid">
              {productSizeOptions.map((size) => (
                <label className="option-check" key={size}>
                  <input type="checkbox" checked={form.sizes.includes(size)} onChange={() => toggleOption('sizes', size)} />
                  {size}
                </label>
              ))}
            </div>
          </label>
          {form.colors.length > 0 && form.sizes.length > 0 && (
            <div className="product-option-field">
              <label>Stok per Warna dan Ukuran</label>
              <div className="variant-stock-grid">
                {form.colors.flatMap((color) => form.sizes.map((size) => {
                  const key = getVariantKey(color, size);
                  return (
                    <label className="variant-stock-item" key={key}>
                      <span>{color} / {size}</span>
                      <input
                        type="number"
                        min="0"
                        value={form.variantStocks?.[key] || 0}
                        onChange={(event) => updateVariantStock(color, size, event.target.value)}
                      />
                    </label>
                  );
                }))}
              </div>
            </div>
          )}
          <label>Harga Jual<input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
          <label>Min. Stok per Varian<input type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} /></label>
          <label className="switch-label"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Status aktif</label>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirm)}
        onCancel={() => setConfirm(null)}
        title={confirm?.active ? 'Nonaktifkan produk?' : 'Aktifkan produk?'}
        description={`Produk ${confirm?.name || ''} akan diubah statusnya.`}
        confirmLabel="Ya, ubah status"
        confirmVariant={confirm?.active ? 'danger' : 'primary'}
        onConfirm={() => {
          onToggle(confirm.id);
          setConfirm(null);
          notify('Status produk berhasil diubah.', 'success');
        }}
      />
    </>
  );
}
