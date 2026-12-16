import { lazy, Suspense, useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './components/Home.jsx';
import AuthRequired from './AuthRequired.jsx';
import NotFound from './NotFound.jsx';
import { ToastContainer } from './Toast.jsx';

const Checkout = lazy(() => import('./Checkout.jsx'));
const Account = lazy(() => import('./Account.jsx'));
const MyOrders = lazy(() => import('./MyOrders.jsx'));
const Favorites = lazy(() => import('./Favorites.jsx'));
const ProductDetail = lazy(() => import('./components/ProductDetail.jsx'));
const CategoryDetail = lazy(() => import('./components/CategoryDetail.jsx'));
const AdminDashboard = lazy(() => import('./AdminDashboard.jsx'));

function App() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleShowToast = (event) => {
      const { type, message } = event.detail;
      const id = Date.now();
      setToasts((prev) => [...prev, { id, type, message }]);
    };

    window.addEventListener('show-toast', handleShowToast);
    return () => window.removeEventListener('show-toast', handleShowToast);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <>
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <Suspense fallback={<p role="status" className="p-8 text-center text-muted-foreground">Đang tải trang…</p>}>
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/account" element={<Account />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/:productName" element={<ProductDetail />} />
        <Route path="/danh-muc/:slug" element={<CategoryDetail />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/auth-required" element={<AuthRequired />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
