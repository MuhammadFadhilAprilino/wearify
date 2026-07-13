import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Modal from '../components/ui/Modal.jsx';

const blankForm = { name: '', gender: 'Pria', active: true };

export default function CategoriesPage({ categories, products, onSave, onToggle, notify }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [confirm, setConfirm] = useState(null);

  function openAdd() {
    setModal({ mode: 'add' });
    setForm(blankForm);
  }

  function openEdit(row) {
    setModal({ mode: 'edit', id: row.id, originalName: row.name });
    setForm({ name: row.name, gender: row.gender || 'Pria', active: row.active });
  }

  function save() {
    if (!form.name.trim()) {
      notify('Nama kategori wajib diisi.', 'error');
      return;
    }
    onSave({
      ...form,
      id: modal.id,
      originalName: modal.originalName,
      name: form.name.trim(),
    });
    setModal(null);
    notify('Kategori berhasil disimpan.', 'success');
  }

  const rows = categories.map((category) => ({
    ...category,
    totalProducts: products.filter((product) => product.category === category.name).length,
  }));

  return (
    <>
      <div className="card">
        <div className="toolbar end">
          <Button onClick={openAdd}>+ Tambah Kategori</Button>
        </div>
        <DataTable
          columns={[
            { key: 'name', label: 'Kategori' },
            { key: 'gender', label: 'Gender' },
            { key: 'totalProducts', label: 'Jumlah Produk' },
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
          ]}
          data={rows}
        />
      </div>
      <Modal
        isOpen={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.mode === 'edit' ? 'Edit Kategori' : 'Tambah Kategori'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>Batal</Button>
            <Button onClick={save}>Simpan</Button>
          </>
        }
      >
        <div className="form-stack">
          <label>Nama Kategori<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label>Gender
            <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>
              <option>Pria</option>
              <option>Wanita</option>
            </select>
          </label>
          <label className="switch-label"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Status aktif</label>
        </div>
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(confirm)}
        onCancel={() => setConfirm(null)}
        title={confirm?.active ? 'Nonaktifkan kategori?' : 'Aktifkan kategori?'}
        description={`Kategori ${confirm?.name || ''} akan diubah statusnya.`}
        confirmLabel="Ya, ubah status"
        confirmVariant={confirm?.active ? 'danger' : 'primary'}
        onConfirm={() => {
          onToggle(confirm.id);
          setConfirm(null);
          notify('Status kategori berhasil diubah.', 'success');
        }}
      />
    </>
  );
}
