import { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, ShieldCheck } from 'lucide-react';
import api from '../services/api';

export default function CartDrawer({ isOpen, onClose, cart, updateQty, removeItem, clearCart, user }) {
  const [step, setStep] = useState('cart');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    street: '',
    city: '',
    state: 'Uttar Pradesh',
    pincode: '',
    paymentMethod: 'Online / UPI / Card'
  });

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const orderDetails = {
      userId: user?.id || null,
      customerName: form.customerName || user?.name,
      customerEmail: form.customerEmail || user?.email,
      customerPhone: form.customerPhone || user?.phone,
      shippingAddress: {
        street: form.street,
        city: form.city,
        state: form.state,
        pincode: form.pincode
      },
      items: cart,
      paymentMethod: form.paymentMethod
    };

    try {
      if (form.paymentMethod === 'COD') {
        const res = await api.post('/orders', orderDetails);
        if (res.data.success) {
          setPlacedOrder(res.data.order);
          clearCart();
          setStep('success');
        }
        return;
      }

      const createRes = await api.post('/payment/create-order', { items: cart });
      if (!createRes.data.success) {
        setError(createRes.data.message || 'Unable to start Razorpay checkout.');
        setSubmitting(false);
        return;
      }

      const { keyId, order: rzpOrder } = createRes.data;

      if (!window.Razorpay) {
        setError('Razorpay SDK failed to load. Check internet connection.');
        setSubmitting(false);
        return;
      }

      const options = {
        key: keyId,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: 'Richa Diamond & Jewellery',
        description: 'Certified Fine Jewellery Purchase',
        order_id: rzpOrder.id,
        prefill: {
          name: orderDetails.customerName,
          email: orderDetails.customerEmail,
          contact: orderDetails.customerPhone
        },
        theme: { color: '#a66e65' },
        handler: async function (response) {
          try {
            const verifyRes = await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderDetails
            });
            if (verifyRes.data.success) {
              setPlacedOrder(verifyRes.data.order);
              clearCart();
              setStep('success');
            }
          } catch (verifyErr) {
            setError(verifyErr.response?.data?.message || 'Payment verification failed.');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: function () {
            setSubmitting(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (resp) {
        setError(resp.error?.description || 'Payment failed. Please try again.');
        setSubmitting(false);
      });
      razorpay.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process checkout.');
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep('cart');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex justify-end" onClick={resetAndClose}>
      <div className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-[#f0e4e4] flex justify-between items-center bg-[#f9f2f2]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={18} className="text-[#1f1414]" />
            <h3 className="font-luxury text-xl text-[#1f1414]">
              {step === 'cart' ? `Shopping Bag (${cart.reduce((s, i) => s + i.quantity, 0)})` : step === 'checkout' ? 'Secure Checkout' : 'Order Confirmed'}
            </h3>
          </div>
          <button onClick={resetAndClose}><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 'cart' && (
            cart.length === 0 ? (
              <div className="text-center py-24 space-y-3">
                <ShoppingBag size={36} className="mx-auto text-[#cbb4a8]" />
                <p className="font-luxury text-xl text-[#1f1414]">Your Bag is Empty</p>
                <p className="text-xs text-[#8a6d6d]">Explore our certified diamond rings, necklaces, and bracelets.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {cart.map(item => (
                  <div key={`${item._id}-${item.selectedSize || 'std'}`} className="flex gap-4 pb-5 border-b border-[#f0e4e4]">
                    <img src={item.image} alt={item.name} className="w-20 h-24 object-cover bg-[#f5eaea] border border-[#f0e4e4]" />
                    <div className="flex-1">
                      <h4 className="font-luxury text-base text-[#1f1414]">{item.name}</h4>
                      <p className="text-[11px] text-[#b58736] mt-0.5">{item.metal} &middot; {item.diamondCarat}</p>
                      {item.selectedSize && (
                        <p className="text-[10px] text-[#6e5252] mt-0.5">Size / Spec: <strong>{item.selectedSize}</strong></p>
                      )}
                      <p className="text-xs font-semibold text-[#1f1414] mt-1.5">
                        {'\u20B9'}{(item.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                      <div className="flex items-center gap-3 mt-2.5">
                        <button onClick={() => updateQty(item._id, item.selectedSize, -1)} className="border border-[#ebd8d8] p-1 hover:bg-[#f9f2f2]">
                          <Minus size={12} />
                        </button>
                        <span className="text-xs font-medium">{item.quantity}</span>
                        <button onClick={() => updateQty(item._id, item.selectedSize, 1)} className="border border-[#ebd8d8] p-1 hover:bg-[#f9f2f2]">
                          <Plus size={12} />
                        </button>
                        <button onClick={() => removeItem(item._id, item.selectedSize)} className="ml-auto text-red-600 hover:text-red-800" title="Remove">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}
              <input
                type="text" required placeholder="Full Name *"
                value={form.customerName || user?.name || ''}
                onChange={e => setForm({ ...form, customerName: e.target.value })}
                className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none"
              />
              <input
                type="email" required placeholder="Email Address *"
                value={form.customerEmail || user?.email || ''}
                onChange={e => setForm({ ...form, customerEmail: e.target.value })}
                className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none"
              />
              <input
                type="tel" required placeholder="Phone Number *"
                value={form.customerPhone || user?.phone || ''}
                onChange={e => setForm({ ...form, customerPhone: e.target.value })}
                className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none"
              />
              <input
                type="text" required placeholder="House / Street Address *"
                value={form.street}
                onChange={e => setForm({ ...form, street: e.target.value })}
                className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text" required placeholder="City *"
                  value={form.city}
                  onChange={e => setForm({ ...form, city: e.target.value })}
                  className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none"
                />
                <input
                  type="text" required placeholder="Pincode *"
                  value={form.pincode}
                  onChange={e => setForm({ ...form, pincode: e.target.value })}
                  className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none"
                />
              </div>
              <input
                type="text" required placeholder="State *"
                value={form.state}
                onChange={e => setForm({ ...form, state: e.target.value })}
                className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none"
              />
              <div>
                <label className="block text-[10px] tracking-[1.5px] uppercase text-[#6e5252] mb-1.5">Payment Mode</label>
                <select
                  value={form.paymentMethod}
                  onChange={e => setForm({ ...form, paymentMethod: e.target.value })}
                  className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none"
                >
                  <option value="Online / UPI / Card">Razorpay Secure (UPI / Cards / NetBanking)</option>
                  <option value="COD">Insured Cash / Card on Delivery (COD)</option>
                </select>
              </div>
            </form>
          )}

          {step === 'success' && placedOrder && (
            <div className="text-center py-12 space-y-4">
              <CheckCircle2 size={46} className="mx-auto text-emerald-700" />
              <p className="text-[10px] tracking-[2.5px] text-[#1f1414] uppercase font-semibold">Order Confirmed</p>
              <h4 className="font-luxury text-2xl text-[#1f1414]">#{placedOrder.orderNumber}</h4>
              {placedOrder.razorpayPaymentId && (
                <p className="text-[11px] text-emerald-700 font-medium">
                  Razorpay Payment ID: {placedOrder.razorpayPaymentId}
                </p>
              )}
              <p className="text-xs text-[#785e5e] leading-relaxed">
                Your certified jewellery order of <strong>{'\u20B9'}{placedOrder.totalAmount.toLocaleString('en-IN')}</strong> is confirmed and will arrive with IGI &amp; BIS hallmark certificates.
              </p>
              <button
                onClick={resetAndClose}
                className="mt-4 bg-[#7f1d1d] text-white font-medium text-white px-6 py-3 text-[10px] tracking-[2px] uppercase"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {cart.length > 0 && step !== 'success' && (
          <div className="p-6 border-t border-[#f0e4e4] bg-[#fdfafa] space-y-3">
            <div className="flex justify-between text-xs text-[#785e5e]">
              <span>Insured Tamper-Proof Shipping</span>
              <span className="text-emerald-700 font-medium">FREE</span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-[#1f1414]">
              <span>Total Payable (Incl. GST)</span>
              <span>{'\u20B9'}{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-[10px] text-[#b58736] flex items-center gap-1">
              <ShieldCheck size={13} className="text-[#1f1414]" /> 100% Certified &amp; Hallmarked Jewellery
            </p>
            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full bg-[#7f1d1d] text-white font-medium hover:bg-[#991b1b] text-white py-4 text-[10px] tracking-[2px] uppercase transition"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3.5 border border-[#ebd8d8] text-[10px] tracking-[1.5px] uppercase"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 bg-[#7f1d1d] text-white font-medium hover:bg-[#991b1b] text-white py-3.5 text-[10px] tracking-[2px] uppercase transition"
                >
                  {submitting ? 'Processing...' : form.paymentMethod === 'COD' ? 'Confirm COD Order' : 'Pay with Razorpay'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}





