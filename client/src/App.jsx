import { useEffect, useMemo, useState } from 'react';
import AppShell from './components/layout/AppShell.jsx';
import Toast from './components/ui/Toast.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CashierSelectPage from './pages/CashierSelectPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import POSPage from './pages/POSPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import StockInPage from './pages/StockInPage.jsx';
import StockOpnamePage from './pages/StockOpnamePage.jsx';
import ReturnsPage from './pages/ReturnsPage.jsx';
import VoidPage from './pages/VoidPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import AuditLogPage from './pages/AuditLogPage.jsx';
import BackupPage from './pages/BackupPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { api } from './services/api.js';

const kasirPages = ['dashboard', 'pos', 'returns', 'transactions', 'void'];
const adminPages = [
  'dashboard',
  'pos',
  'returns',
  'transactions',
  'products',
  'categories',
  'stock-in',
  'stock-opname',
  'void',
  'reports',
  'settings',
  'audit-log',
  'backup',
];

const emptySettings = {
  name: '',
  phone: '',
  address: '',
  returnLimitDays: 7,
  bestSellerThreshold: 10,
  ownerName: '',
  ownerEmail: '',
  ownerPassword: '',
};

export default function App() {
  const [authStage, setAuthStage] = useState('login');
  const [session, setSession] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cashiers, setCashiers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [returns, setReturns] = useState([]);
  const [activities, setActivities] = useState([]);
  const [stockInHistory, setStockInHistory] = useState([]);
  const [opnameHistory, setOpnameHistory] = useState([]);
  const [settings, setSettings] = useState(emptySettings);
  const [logs, setLogs] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const allowedPages = useMemo(() => {
    if (!session) return [];
    return session.role === 'admin' ? adminPages : kasirPages;
  }, [session]);

  useEffect(() => {
    loadBootstrap();
  }, []);

  function applyData(data) {
    if (data.products) setProducts(data.products);
    if (data.categories) setCategories(data.categories);
    if (data.cashiers) setCashiers(data.cashiers);
    if (data.transactions) setTransactions(data.transactions);
    if (data.returns) setReturns(data.returns);
    if (data.activities) setActivities(data.activities);
    if (data.stockInHistory) setStockInHistory(data.stockInHistory);
    if (data.opnameHistory) setOpnameHistory(data.opnameHistory);
    if (data.settings) setSettings(data.settings);
    if (data.logs) setLogs(data.logs);
  }

  async function loadBootstrap() {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api.bootstrap();
      applyData(data);
      const auth = await api.me();
      if (auth.session) {
        setSession(auth.session);
        setAuthStage('app');
      }
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  function notify(message, type = 'info') {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  }

  async function loginAdmin(email, password) {
    try {
      const result = await api.loginAdmin({ email, password });
      applyData(result.data);
      setSession(result.session);
      setAuthStage('app');
      setActivePage('dashboard');
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }

  function startCashierLogin() {
    setAuthStage('cashier-select');
  }

  async function selectCashier(cashier, pin) {
    try {
      const result = await api.loginCashier({ cashierId: cashier.id, pin });
      applyData(result.data);
      setSession(result.session);
      setAuthStage('app');
      setActivePage('dashboard');
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }

  async function logout() {
    try {
      await api.logout();
    } catch {
      // Local logout still clears the UI if the server session already expired.
    }
    setSession(null);
    setAuthStage('login');
    setActivePage('dashboard');
  }

  function navigate(page) {
    setActivePage(allowedPages.includes(page) ? page : 'dashboard');
  }

  async function saveProduct(product) {
    try {
      applyData(await api.saveProduct(product));
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function toggleProduct(id) {
    try {
      applyData(await api.toggleProduct(id));
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function saveCategory(category) {
    try {
      applyData(await api.saveCategory(category));
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function toggleCategory(id) {
    try {
      applyData(await api.toggleCategory(id));
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function saveStockIn(record) {
    try {
      applyData(await api.saveStockIn(record));
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function finishOpname(opname) {
    try {
      applyData(await api.finishOpname(opname));
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }

  async function checkout({ cart, paymentMethod, cashPaid, cashier }) {
    const result = await api.checkout({ cart, paymentMethod, cashPaid, cashier });
    applyData(result);
    return result.invoice;
  }

  async function processReturn(data) {
    try {
      applyData(await api.processReturn(data));
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }

  async function voidTransaction(id, reason) {
    try {
      applyData(await api.voidTransaction(id, { reason, actor: session.name }));
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }

  async function saveSettings(nextSettings) {
    try {
      const result = await api.saveSettings(nextSettings);
      applyData(result);
      setSession((prev) => prev?.role === 'admin' ? {
        ...prev,
        name: result.settings.ownerName || prev.name,
        email: result.settings.ownerEmail || prev.email,
      } : prev);
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }

  async function saveCashier(cashier) {
    try {
      applyData(await api.saveCashier(cashier));
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }

  function renderPage() {
    if (!allowedPages.includes(activePage)) return <NotFoundPage />;

    const common = { notify };
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage role={session.role} session={session} products={products} transactions={transactions} returns={returns} activities={activities} settings={settings} onNavigate={navigate} />;
      case 'pos':
        return <POSPage products={products} categories={categories} session={session} onCheckout={checkout} store={settings} {...common} />;
      case 'returns':
        return <ReturnsPage role={session.role} session={session} transactions={transactions} returns={returns} onReturn={processReturn} {...common} />;
      case 'transactions':
        return <TransactionsPage role={session.role} session={session} cashiers={cashiers} transactions={transactions} returns={returns} />;
      case 'products':
        return <ProductsPage products={products} categories={categories} onSave={saveProduct} onToggle={toggleProduct} {...common} />;
      case 'categories':
        return <CategoriesPage categories={categories} products={products} onSave={saveCategory} onToggle={toggleCategory} {...common} />;
      case 'stock-in':
        return <StockInPage products={products} history={stockInHistory} session={session} onSave={saveStockIn} {...common} />;
      case 'stock-opname':
        return <StockOpnamePage products={products} history={opnameHistory} session={session} onFinish={finishOpname} {...common} />;
      case 'void':
        return <VoidPage transactions={transactions} returns={returns} onVoid={voidTransaction} {...common} />;
      case 'reports':
        return <ReportsPage transactions={transactions} returns={returns} {...common} />;
      case 'settings':
        return <SettingsPage cashiers={cashiers} settings={settings} onSaveSettings={saveSettings} onSaveCashier={saveCashier} {...common} />;
      case 'audit-log':
        return <AuditLogPage logs={logs} />;
      case 'backup':
        return <BackupPage {...common} />;
      default:
        return <NotFoundPage />;
    }
  }

  if (loading) {
    return <div className="auth-page"><div className="auth-card"><h2>Memuat data database...</h2></div></div>;
  }

  if (loadError) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2>API/database belum siap</h2>
          <p className="muted-text">{loadError}</p>
          <button className="primary-btn" onClick={loadBootstrap}>Coba Lagi</button>
        </div>
      </div>
    );
  }

  return (
    <>
      {authStage === 'login' && (
        <LoginPage
          ownerEmail={settings.ownerEmail}
          onLoginAdmin={loginAdmin}
          onLoginCashier={startCashierLogin}
        />
      )}
      {authStage === 'cashier-select' && <CashierSelectPage cashiers={cashiers} onSelect={selectCashier} onBack={() => setAuthStage('login')} />}
      {authStage === 'app' && session && (
        <AppShell session={session} activePage={activePage} onNavigate={navigate} onLogout={logout}>
          {renderPage()}
        </AppShell>
      )}
      <Toast toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((toast) => toast.id !== id))} />
    </>
  );
}
