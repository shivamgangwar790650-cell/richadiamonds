import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Gem, ShoppingBag, Users, Package,
  LogOut, Lock, Mail, ArrowLeft, Plus, TrendingUp,
  ShieldCheck, Trash2, Edit3, Upload, X
} from 'lucide-react';
import api from '../../services/api';

const emptyProduct = {
  name: '',
  category: 'Diamond Rings',
  price: '',
  wholesalePrice: '',
  minWholesaleQty: 5,
  metal: '18K Rose Gold',
  diamondCarat: '0.50 ct VVS-EF',
  stock: 10,
  tag: 'NEW ARRIVAL',
  image: '',
  description: ''
};

export default function AdminDashboardPage() {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const [products, setProducts] = useState([]);
  const [overview, setOverview] = useState({ totalRevenue: 0, orders: [], enquiries: [], customers: [] });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    checkAdminAuth();
  }, []);

  const checkAdminAuth = async () => {
    try {
      const res = await api.get('/admin/me');
      if (res.data.success) {
        setAdmin(res.data.admin);
        loadAllAdminData();
      }
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  const loadAllAdminData = async () => {
    try {
      const [prodRes, ovRes] = await Promise.all([
        api.get('/products/admin/all'),
        api.get('/orders/admin/overview')
      ]);
      if (prodRes.data.success) setProducts(prodRes.data.products);
      if (ovRes.data.success) setOverview(ovRes.data);
    } catch (err) {
      console.error('Admin data error:', err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/admin/login', { email, password });
      if (res.data.success) {
        setAdmin(res.data.admin);
        setEmail('');
        setPassword('');
        loadAllAdminData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Admin login failed. Check credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/admin/logout');
    } finally {
      setAdmin(null);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/products/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setProductForm(prev => ({ ...prev, image: res.data.imageUrl }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, productForm);
        setNotice('Jewellery item updated successfully.');
      } else {
        await api.post('/products', productForm);
        setNotice('New jewellery item published to live store.');
      }
      setShowForm(false);
      setEditingId(null);
      setProductForm(emptyProduct);
      loadAllAdminData();
      setTimeout(() => setNotice(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Could not save product');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setProductForm({
      name: item.name,
      category: item.category,
      price: item.price,
      wholesalePrice: item.wholesalePrice || '',
      minWholesaleQty: item.minWholesaleQty || 5,
      metal: item.metal || '18K Rose Gold',
      diamondCarat: item.diamondCarat || '',
      stock: item.stock,
      tag: item.tag || 'NEW ARRIVAL',
      image: item.image,
      description: item.description || ''
    });
    setShowForm(true);
    setActiveTab('products');
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from Richa Diamond & Jewellery catalog?`)) return;
    try {
      await api.delete(`/products/${id}`);
      loadAllAdminData();
      setNotice('Product removed from catalog.');
      setTimeout(() => setNotice(''), 3000);
    } catch {
      alert('Failed to delete product');
    }
  };

  const handleOrderStatus = async (orderId, orderStatus) => {
    await api.put(`/orders/admin/order/${orderId}`, { orderStatus });
    loadAllAdminData();
  };

  const handleEnquiryStatus = async (id, status) => {
    await api.put(`/orders/admin/wholesale/${id}`, { status });
    loadAllAdminData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-[#1f1414]">
        <p className="tracking-[3px] text-xs uppercase">Verifying Admin Session...</p>
      </div>
    );
  }

  // SEPARATE ADMIN LOGIN SCREEN
  if (!admin) {
    return (
      <div className="min-h-screen bg-[#f9f2f2] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#e7d8ce] p-10 shadow-md">
          <div className="text-center mb-8">
            <p className="text-[10px] tracking-[3px] text-[#ac7b70] font-semibold uppercase">
              Restricted Executive Portal
            </p>
            <h1 className="font-luxury text-3xl text-[#1f1414] mt-2 tracking-[4px]">
              RICHA
            </h1>
            <p className="text-[9px] tracking-[3px] text-[#b58736] mt-1">
              ADMINISTRATION PANEL
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-700 text-xs text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] tracking-[2px] text-[#6e5252] uppercase mb-2">
                Admin Email
              </label>
              <div className="flex items-center border border-[#ebd8d8] bg-white px-3">
                <Mail size={16} className="text-[#1f1414]" />
                <input
                  type="email" required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@richadiamond.com"
                  className="w-full p-3 text-sm outline-none bg-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] tracking-[2px] text-[#6e5252] uppercase mb-2">
                Password
              </label>
              <div className="flex items-center border border-[#ebd8d8] bg-white px-3">
                <Lock size={16} className="text-[#1f1414]" />
                <input
                  type="password" required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full p-3 text-sm outline-none bg-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#7f1d1d] hover:bg-[#991b1b] text-white py-4 text-[10px] tracking-[2px] uppercase transition"
            >
              {submitting ? 'Authenticating...' : 'Access Admin Dashboard'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#f0e4e4] text-center">
            <Link to="/" className="inline-flex items-center gap-2 text-[10px] tracking-[1.5px] text-[#b58736] hover:text-[#1f1414]">
              <ArrowLeft size={14} /> RETURN TO CUSTOMER STOREFRONT
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // SEPARATE ADMIN MANAGEMENT CONSOLE
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: `Jewellery Catalog (${products.length})`, icon: Gem },
    { id: 'orders', label: `Orders (${overview.orders.length})`, icon: ShoppingBag },
    { id: 'wholesale', label: `Wholesale (${overview.enquiries.length})`, icon: Package },
    { id: 'customers', label: `Customers (${overview.customers.length})`, icon: Users },
  ];

  return (
    <div className="min-h-screen bg-[#fdfafa] flex flex-col md:flex-row text-[#1f1414]">
      <aside className="w-full md:w-64 bg-[#3b0a0e] text-[#f8eee7] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-[#5e4941]">
            <h2 className="font-luxury text-2xl tracking-[5px]">RICHA</h2>
            <p className="text-[8px] tracking-[2.5px] text-[#d4a853] mt-1">
              DIAMOND &amp; JEWELLERY ADMIN
            </p>
          </div>

          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-[1px] transition text-left ${
                    active ? 'bg-[#7f1d1d] text-white' : 'text-[#e4d5cc] hover:bg-[#56423b]'
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#5e4941] space-y-3">
          <div className="px-2">
            <p className="text-xs font-medium text-white flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[#d4a853]" /> {admin.name}
            </p>
            <p className="text-[10px] text-[#b4c7bd] uppercase tracking-[1px] mt-0.5">{admin.role}</p>
          </div>
          <Link to="/" className="block px-4 py-2 text-[11px] text-[#d4a853] hover:underline">
            View Customer Website &rarr;
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-[#290609] hover:bg-[#2a1f1b] text-[#f8eee7] py-2.5 text-[10px] tracking-[1.5px] uppercase transition"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10 overflow-x-auto">
        <div className="flex flex-wrap justify-between items-center gap-4 pb-6 border-b border-[#e8dcd3]">
          <div>
            <p className="text-[10px] tracking-[2.5px] text-[#ac7b70] uppercase font-semibold">
              Management Console
            </p>
            <h1 className="font-luxury text-3xl text-[#1f1414] mt-1 capitalize">
              {activeTab}
            </h1>
          </div>
          <button
            onClick={() => {
              setEditingId(null);
              setProductForm(emptyProduct);
              setShowForm(true);
              setActiveTab('products');
            }}
            className="inline-flex items-center gap-2 bg-[#7f1d1d] hover:bg-[#991b1b] text-white px-5 py-3 text-[10px] tracking-[1.8px] uppercase transition"
          >
            <Plus size={15} /> Add New Jewellery
          </button>
        </div>

        {notice && (
          <div className="mt-6 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
            {notice}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="mt-8 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { title: 'Total Revenue', value: `\u20B9${overview.totalRevenue.toLocaleString('en-IN')}`, note: `${overview.orders.length} total orders` },
                { title: 'Live Products', value: products.length, note: 'Published in store' },
                { title: 'Wholesale Leads', value: overview.enquiries.length, note: 'B2B partner requests' },
                { title: 'Registered Clients', value: overview.customers.length, note: 'Customer accounts' },
              ].map((stat) => (
                <div key={stat.title} className="bg-white border border-[#e8dcd3] p-6">
                  <p className="text-[10px] tracking-[2px] text-[#b58736] uppercase">{stat.title}</p>
                  <p className="font-luxury text-3xl text-[#1f1414] my-2">{stat.value}</p>
                  <p className="text-[11px] text-[#1f1414] flex items-center gap-1">
                    <TrendingUp size={13} /> {stat.note}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#e8dcd3] p-8">
              <h3 className="font-luxury text-xl text-[#1f1414]">Executive Control Center</h3>
              <p className="text-xs text-[#785e5e] mt-2 leading-relaxed max-w-2xl">
                Manage your Richa Diamond &amp; Jewellery retail and wholesale operations from this dashboard. All products, stock quantities, customer orders, and B2B leads synchronize directly with your MongoDB database.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="mt-8 space-y-8">
            {showForm && (
              <div className="bg-white border border-[#ebd8d8] p-6 md:p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-luxury text-xl text-[#1f1414]">
                    {editingId ? 'Edit Jewellery Piece' : 'Add New Jewellery Piece'}
                  </h3>
                  <button onClick={() => setShowForm(false)} className="text-[#b58736] hover:text-black">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Product Name *</label>
                    <input type="text" required value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} placeholder="e.g., Imperial Solitaire Ring" className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Category *</label>
                    <select value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none">
                      <option>Diamond Rings</option>
                      <option>Necklaces</option>
                      <option>Earrings</option>
                      <option>Bracelets</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Retail Price ({'\u20B9'}) *</label>
                    <input type="number" required min="0" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} placeholder="48999" className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Wholesale Price ({'\u20B9'}) &amp; MOQ</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" min="0" value={productForm.wholesalePrice} onChange={e => setProductForm({ ...productForm, wholesalePrice: e.target.value })} placeholder="Wholesale Rate" className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                      <input type="number" min="1" value={productForm.minWholesaleQty} onChange={e => setProductForm({ ...productForm, minWholesaleQty: e.target.value })} placeholder="MOQ (e.g. 5)" className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Gold / Metal Purity</label>
                    <input type="text" value={productForm.metal} onChange={e => setProductForm({ ...productForm, metal: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Diamond Carat &amp; Clarity</label>
                    <input type="text" value={productForm.diamondCarat} onChange={e => setProductForm({ ...productForm, diamondCarat: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Available Stock (pcs)</label>
                    <input type="number" min="0" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Badge Tag</label>
                    <select value={productForm.tag} onChange={e => setProductForm({ ...productForm, tag: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none">
                      <option>BESTSELLER</option>
                      <option>NEW ARRIVAL</option>
                      <option>EXCLUSIVE</option>
                      <option>POPULAR</option>
                      <option>NONE</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Product Image (Upload Photo OR Paste Image URL) *</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <label className="inline-flex items-center justify-center gap-2 border border-[#a66e65] text-[#1f1414] px-4 py-3 text-[10px] tracking-[1.5px] uppercase cursor-pointer hover:bg-[#f9f2f2]">
                        <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Photo'}
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>
                      <input type="text" required value={productForm.image} onChange={e => setProductForm({ ...productForm, image: e.target.value })} placeholder="https://... or upload from device" className="flex-1 border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Description</label>
                    <textarea rows="2" value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                  </div>
                  <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 border border-[#ebd8d8] text-[10px] tracking-[1.5px] uppercase">Cancel</button>
                    <button type="submit" className="px-8 py-3 bg-[#7f1d1d] hover:bg-[#991b1b] text-white text-[10px] tracking-[1.8px] uppercase">{editingId ? 'Update Jewellery' : 'Publish Jewellery'}</button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white border border-[#e8dcd3] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e8dcd3] text-[10px] tracking-[1.8px] text-[#b58736] uppercase bg-[#f7f1eb]">
                    <th className="p-4">Jewellery</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Retail Price</th>
                    <th className="p-4">Wholesale</th>
                    <th className="p-4">Specs</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee4dc] text-xs">
                  {products.map(item => (
                    <tr key={item._id} className="hover:bg-[#fdfafa]">
                      <td className="p-4 flex items-center gap-3">
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-cover bg-[#f5eaea]" />
                        <div>
                          <p className="font-medium text-[#1f1414]">{item.name}</p>
                          <span className="text-[9px] tracking-[1px] text-[#1f1414]">{item.tag}</span>
                        </div>
                      </td>
                      <td className="p-4">{item.category}</td>
                      <td className="p-4 font-semibold">{'\u20B9'}{Number(item.price).toLocaleString('en-IN')}</td>
                      <td className="p-4 text-[#785e5e]">{item.wholesalePrice ? `\u20B9${Number(item.wholesalePrice).toLocaleString('en-IN')} (${item.minWholesaleQty}+ pcs)` : '-'}</td>
                      <td className="p-4 text-[11px] text-[#785e5e]">{item.metal} &middot; {item.diamondCarat}</td>
                      <td className="p-4">{item.stock} pcs</td>
                      <td className="p-4 text-right space-x-2">
                        <button onClick={() => handleEdit(item)} className="p-2 text-[#6e5252] hover:text-[#1f1414]"><Edit3 size={15} /></button>
                        <button onClick={() => handleDelete(item._id, item.name)} className="p-2 text-red-600 hover:text-red-800"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="mt-8 bg-white border border-[#e8dcd3] overflow-x-auto">
            {overview.orders.length === 0 ? (
              <p className="p-10 text-center text-xs text-[#785e5e]">No customer orders yet.</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e8dcd3] text-[10px] tracking-[1.8px] text-[#b58736] uppercase bg-[#f7f1eb]">
                    <th className="p-4">Order #</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee4dc] text-xs">
                  {overview.orders.map(o => (
                    <tr key={o._id}>
                      <td className="p-4 font-semibold">{o.orderNumber}</td>
                      <td className="p-4">
                        <p className="font-medium">{o.customerName}</p>
                        <p className="text-[11px] text-[#785e5e]">{o.customerPhone} &middot; {o.shippingAddress?.city}</p>
                      </td>
                      <td className="p-4 text-[11px]">{o.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}</td>
                      <td className="p-4 font-semibold">{'\u20B9'}{o.totalAmount.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-[11px]">{o.paymentMethod}</td>
                      <td className="p-4">
                        <select
                          value={o.orderStatus}
                          onChange={e => handleOrderStatus(o._id, e.target.value)}
                          className="border border-[#ebd8d8] p-2 text-xs bg-white"
                        >
                          <option>Processing</option>
                          <option>Confirmed</option>
                          <option>Shipped</option>
                          <option>Delivered</option>
                          <option>Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'wholesale' && (
          <div className="mt-8 bg-white border border-[#e8dcd3] overflow-x-auto">
            {overview.enquiries.length === 0 ? (
              <p className="p-10 text-center text-xs text-[#785e5e]">No wholesale enquiries yet.</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e8dcd3] text-[10px] tracking-[1.8px] text-[#b58736] uppercase bg-[#f7f1eb]">
                    <th className="p-4">Business</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">City &amp; GST</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee4dc] text-xs">
                  {overview.enquiries.map(eq => (
                    <tr key={eq._id}>
                      <td className="p-4 font-medium">{eq.businessName}</td>
                      <td className="p-4">{eq.contactPerson} ({eq.phone})</td>
                      <td className="p-4">{eq.city} {eq.gstNumber ? `(${eq.gstNumber})` : ''}</td>
                      <td className="p-4">{eq.estimatedQuantity}</td>
                      <td className="p-4">
                        <select
                          value={eq.status}
                          onChange={e => handleEnquiryStatus(eq._id, e.target.value)}
                          className="border border-[#ebd8d8] p-2 text-xs bg-white"
                        >
                          <option>New</option>
                          <option>Contacted</option>
                          <option>Quoted</option>
                          <option>Closed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="mt-8 bg-white border border-[#e8dcd3] overflow-x-auto">
            {overview.customers.length === 0 ? (
              <p className="p-10 text-center text-xs text-[#785e5e]">No registered customers yet.</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e8dcd3] text-[10px] tracking-[1.8px] text-[#b58736] uppercase bg-[#f7f1eb]">
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee4dc] text-xs">
                  {overview.customers.map(c => (
                    <tr key={c._id}>
                      <td className="p-4 font-medium">{c.name}</td>
                      <td className="p-4">{c.email}</td>
                      <td className="p-4">{c.phone || '-'}</td>
                      <td className="p-4">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}



