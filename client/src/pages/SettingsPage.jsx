import { useEffect, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Modal from '../components/ui/Modal.jsx';

export default function SettingsPage({ cashiers, settings, onSaveSettings, onSaveCashier, notify }) {
  const [tab, setTab] = useState('general');
  const [form, setForm] = useState(settings);
  const [cashierModal, setCashierModal] = useState(null);
  const [cashierForm, setCashierForm] = useState({ name: '', pin: '', active: true });

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  async function saveSettings() {
    if (await onSaveSettings(form)) {
      notify('Pengaturan berhasil disimpan.', 'success');
    }
  }

  async function saveOwner() {
    if (!form.ownerName?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.ownerEmail || '')) {
      notify('Nama dan email owner harus valid.', 'error');
      return;
    }
    if (form.ownerPassword && form.ownerPassword.length < 6) {
      notify('Password owner minimal 6 karakter.', 'error');
      return;
    }
    if (await onSaveSettings(form)) {
      notify('Profil owner berhasil diperbarui.', 'success');
      setForm((current) => ({ ...current, ownerPassword: '' }));
    }
  }

  function openCashier(row) {
    setCashierForm(row ? { ...row, pin: '' } : { name: '', pin: '', active: true });
    setCashierModal(row ? 'edit' : 'add');
  }

  async function saveCashier() {
    if (!cashierForm.name || (!cashierForm.id && !/^\d{4}$/.test(cashierForm.pin)) || (cashierForm.pin && !/^\d{4}$/.test(cashierForm.pin))) {
      notify('Nama kasir wajib diisi. PIN harus 4 digit jika dibuat atau diubah.', 'error');
      return;
    }
    if (await onSaveCashier(cashierForm)) {
      setCashierModal(null);
      notify('Data kasir berhasil disimpan.', 'success');
    }
  }

  return (
    <>
      <div className="card">
        <div className="tabs">
          <button className={tab === 'general' ? 'active' : ''} onClick={() => setTab('general')}>Umum</button>
          <button className={tab === 'owner' ? 'active' : ''} onClick={() => setTab('owner')}>Akun Owner</button>
          <button className={tab === 'cashier' ? 'active' : ''} onClick={() => setTab('cashier')}>Kasir</button>
          <button className={tab === 'product' ? 'active' : ''} onClick={() => setTab('product')}>Produk</button>
        </div>
        {tab === 'general' && (
          <div className="form-stack compact">
            <label>Nama Toko<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>Nomor Telepon<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label>Alamat<textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
            <label>Batas Hari Retur<input type="number" value={form.returnLimitDays} onChange={(e) => setForm({ ...form, returnLimitDays: e.target.value })} /></label>
            <Button onClick={saveSettings}>Simpan Pengaturan</Button>
          </div>
        )}
        {tab === 'owner' && (
          <div className="form-stack compact">
            <label>Nama Owner<input value={form.ownerName || ''} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} /></label>
            <label>Email Owner<input type="email" value={form.ownerEmail || ''} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} /></label>
            <label>Password Baru<input type="password" value={form.ownerPassword || ''} onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })} /></label>
            <small className="muted-text">Password minimal 6 karakter. Data tersimpan melalui backend Wearify.</small>
            <Button onClick={saveOwner}>Simpan Akun Owner</Button>
          </div>
        )}
        {tab === 'cashier' && (
          <>
            <div className="toolbar end"><Button onClick={() => openCashier(null)}>+ Tambah Kasir</Button></div>
            <DataTable
              columns={[
                { key: 'name', label: 'Nama Kasir' },
                { key: 'pin', label: 'PIN', render: () => '••••' },
                { key: 'active', label: 'Status', render: (row) => <Badge variant={row.active ? 'success' : 'neutral'}>{row.active ? 'Aktif' : 'Nonaktif'}</Badge> },
                { key: 'actions', label: 'Aksi', render: (row) => <Button size="sm" variant="secondary" onClick={() => openCashier(row)}>Edit PIN</Button> },
              ]}
              data={cashiers}
            />
          </>
        )}
        {tab === 'product' && (
          <div className="form-stack compact">
            <label>Threshold Produk Terlaris<input type="number" value={form.bestSellerThreshold} onChange={(e) => setForm({ ...form, bestSellerThreshold: e.target.value })} /></label>
            <Button onClick={saveSettings}>Simpan Pengaturan</Button>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(cashierModal)}
        onClose={() => setCashierModal(null)}
        title={cashierModal === 'edit' ? 'Edit Kasir' : 'Tambah Kasir'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCashierModal(null)}>Batal</Button>
            <Button onClick={saveCashier}>Simpan</Button>
          </>
        }
      >
        <div className="form-stack compact">
          <label>Nama Kasir<input value={cashierForm.name} onChange={(e) => setCashierForm({ ...cashierForm, name: e.target.value })} /></label>
          <label>PIN 4 digit<input type="password" maxLength="4" value={cashierForm.pin} onChange={(e) => setCashierForm({ ...cashierForm, pin: e.target.value.replace(/\D/g, '') })} /></label>
          <label className="switch-label"><input type="checkbox" checked={cashierForm.active} onChange={(e) => setCashierForm({ ...cashierForm, active: e.target.checked })} /> Status aktif</label>
        </div>
      </Modal>
    </>
  );
}
