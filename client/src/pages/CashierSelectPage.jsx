import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';

export default function CashierSelectPage({ cashiers, onSelect, onBack }) {
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const activeCashiers = cashiers.filter((cashier) => cashier.active);

  async function submitPin() {
    if (!selected) return;
    const ok = await onSelect(selected, pin);
    if (!ok) {
      setError('Kasir tidak aktif atau PIN tidak sesuai.');
      return;
    }
  }

  return (
    <div className="cashier-page">
      <div className="cashier-panel">
        <button className="back-link" onClick={onBack}>← Kembali ke login</button>
        <h1>Pilih Kasir</h1>
        <p className="muted-text">Pilih nama kasir aktif, lalu masukkan PIN 4 digit.</p>
        <div className="cashier-grid">
          {activeCashiers.map((cashier) => (
            <button
              key={cashier.id}
              className="cashier-card"
              onClick={() => {
                setSelected(cashier);
                setPin('');
                setError('');
              }}
            >
              <span>{cashier.name.charAt(0)}</span>
              <strong>{cashier.name}</strong>
              <small>Kasir aktif</small>
            </button>
          ))}
        </div>
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Masukkan PIN untuk ${selected.name}` : 'Masukkan PIN'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Batal</Button>
            <Button onClick={submitPin}>Masuk</Button>
          </>
        }
      >
        <input
          type="password"
          maxLength="4"
          inputMode="numeric"
          value={pin}
          onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))}
          placeholder="••••"
          className={error ? 'input-error' : ''}
        />
        {error && <small className="error-text">{error}</small>}
      </Modal>
    </div>
  );
}
