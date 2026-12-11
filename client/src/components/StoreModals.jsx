import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';

export function WholesaleModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    businessName: '', contactPerson: '', email: '', phone: '',
    city: '', gstNumber: '', estimatedQuantity: '10-25 pieces', message: ''
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/orders/wholesale', form);
      if (res.data.success) setSent(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white border border-[#e7d8ce] max-w-lg w-full p-8 relative shadow-lg" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-5 top-5"><X size={20} /></button>

        {sent ? (
          <div className="text-center py-8 space-y-3">
            <p className="text-[10px] tracking-[2.5px] text-[#1f1414] uppercase font-semibold">B2B Partnership</p>
            <h3 className="font-luxury text-2xl text-[#1f1414]">Enquiry Received</h3>
            <p className="text-xs text-[#785e5e] leading-relaxed">
              Thank you! Our wholesale desk will contact you shortly with our B2B diamond rate card and lookbook.
            </p>
            <button onClick={() => { setSent(false); onClose(); }} className="mt-4 bg-[#7f1d1d] text-white font-medium text-white px-6 py-3 text-[10px] tracking-[2px] uppercase">
              Close
            </button>
          </div>
        ) : (
          <>
            <p className="text-[10px] tracking-[2.5px] text-[#1f1414] uppercase text-center font-semibold">B2B & Retail Partners</p>
            <h3 className="font-luxury text-2xl text-[#1f1414] text-center mt-1 mb-6">Wholesale Enquiry</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input type="text" required placeholder="Jewellery Store / Business Name *" value={form.businessName} onChange={e => setForm({ ...form, businessName: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Contact Person *" value={form.contactPerson} onChange={e => setForm({ ...form, contactPerson: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                <input type="tel" required placeholder="Phone / WhatsApp *" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="email" required placeholder="Business Email *" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                <input type="text" required placeholder="City *" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="GST Number (Optional)" value={form.gstNumber} onChange={e => setForm({ ...form, gstNumber: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
                <select value={form.estimatedQuantity} onChange={e => setForm({ ...form, estimatedQuantity: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none">
                  <option>5-10 pieces</option>
                  <option>10-25 pieces</option>
                  <option>25-50 pieces</option>
                  <option>50+ pieces</option>
                </select>
              </div>
              <textarea rows="2" placeholder="Specific requirements (Solitaire rings, tennis bracelets, custom designs...)" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none" />
              <button type="submit" disabled={loading} className="w-full bg-[#7f1d1d] text-white font-medium hover:bg-[#991b1b] text-white py-3.5 text-[10px] tracking-[2px] uppercase transition">
                {loading ? 'Submitting...' : 'Submit Wholesale Request'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export function MyOrdersModal({ isOpen, onClose, user }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (isOpen && user) {
      api.get('/orders/my-orders')
        .then(res => { if (res.data.success) setOrders(res.data.orders); })
        .catch(() => setOrders([]));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white border border-[#e7d8ce] max-w-xl w-full max-h-[80vh] overflow-y-auto p-8 relative shadow-lg" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-5 top-5"><X size={20} /></button>
        <p className="text-[10px] tracking-[2.5px] text-[#1f1414] uppercase font-semibold">Client Account</p>
        <h3 className="font-luxury text-2xl text-[#1f1414] mt-1 mb-6">Your Order History</h3>
        {!user ? (
          <p className="text-xs text-[#785e5e]">Please sign in using the account icon to view your order history.</p>
        ) : orders.length === 0 ? (
          <p className="text-xs text-[#785e5e]">No orders placed yet.</p>
        ) : (
          <div className="space-y-4">
            {orders.map(o => (
              <div key={o._id} className="border border-[#e8dcd3] p-4 bg-[#fdfafa] text-xs space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span>Order #{o.orderNumber}</span>
                  <span className="text-[#1f1414] uppercase tracking-[1px]">{o.orderStatus}</span>
                </div>
                <p className="text-[#785e5e]">
                  {o.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                </p>
                <div className="flex justify-between pt-1 text-[11px] text-[#6e5252]">
                  <span>{new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
                  <span className="font-semibold text-[#1f1414]">{'\u20B9'}{o.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}





