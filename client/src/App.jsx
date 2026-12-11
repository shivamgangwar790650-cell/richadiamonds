import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import CustomerLayout from './layouts/CustomerLayout';
import HomePage from './pages/customer/HomePage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* SEPARATE ADMIN PORTAL (/admin) */}
        <Route path="/admin/*" element={<AdminDashboardPage />} />

        {/* SEPARATE CUSTOMER STOREFRONT (/) */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
