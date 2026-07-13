import { useEffect, useState } from 'react';
import Button from '../components/ui/Button.jsx';

export default function LoginPage({ ownerEmail, onLoginAdmin, onLoginCashier }) {
  const [email, setEmail] = useState(ownerEmail);
  const [password, setPassword] = useState('password');

  useEffect(() => setEmail(ownerEmail), [ownerEmail]);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand centered">
          <div className="brand-mark">W</div>
          <div>
            <h1>Wearify</h1>
            <p>Inventory & Sales MIS</p>
          </div>
        </div>
        <h2>Masuk ke Sistem Toko</h2>
        <p className="muted-text">
          Data toko dimuat dari API Wearify. Masuk sebagai owner atau pilih kasir aktif.
        </p>
        <label>Email</label>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <label>Password</label>
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <Button className="full" onClick={() => onLoginAdmin(email, password)}>Masuk sebagai Owner/Admin</Button>
        <Button className="full" variant="secondary" onClick={onLoginCashier}>Masuk sebagai Kasir</Button>
      </div>
    </div>
  );
}
