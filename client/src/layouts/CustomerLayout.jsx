import { useState, useEffect } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, Search, User, Package, ShoppingBag, X, MapPin, Phone, Mail, Clock, Sparkles, ShieldCheck, Award } from 'lucide-react';
import api from '../services/api';
import AuthModal from '../components/AuthModal';
import CartDrawer from '../components/CartDrawer';
import { WholesaleModal, MyOrdersModal } from '../components/StoreModals';

export default function CustomerLayout() {
  const [menu, setMenu] = useState(false);
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [wholesaleOpen, setWholesaleOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api.get('/auth/me')
      .then(res => { if (res.data.success) setUser(res.data.user); })
      .catch(() => setUser(null));
  }, []);

  const handleAddToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === product._id && i.selectedSize === product.selectedSize);
      if (existing) {
        return prev.map(i => (i._id === product._id && i.selectedSize === product.selectedSize) ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateQty = (id, selectedSize, delta) => {
    setCart(prev => prev.map(i => (i._id === id && i.selectedSize === selectedSize) ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i));
  };

  const removeItem = (id, selectedSize) => {
    setCart(prev => prev.filter(i => !(i._id === id && i.selectedSize === selectedSize)));
  };

  const totalBagCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1f1414]">
      {/* Highlighted Crimson Trust Bar with GSTIN & ISO 9001:2015 Badges */}
      <div className="bg-[#7f1d1d] text-white px-[5%] py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[1px] border-b border-[#991b1b]">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="inline-flex items-center gap-1.5 bg-white/10 border border-[#fde68a]/40 text-[#fde68a] px-2.5 py-0.5 rounded-full font-semibold">
            <ShieldCheck size={12} /> GSTIN: 09ABGFR9238L1ZG
          </span>
          <span className="inline-flex items-center gap-1.5 bg-white/10 border border-[#fde68a]/40 text-[#fde68a] px-2.5 py-0.5 rounded-full font-semibold">
            <Award size={12} /> ISO 9001:2015 · QSR/QR/2604425028
          </span>
          <span className="inline-flex items-center gap-1.5 bg-white/10 border border-[#fde68a]/40 text-[#fde68a] px-2.5 py-0.5 rounded-full font-semibold">
            <Sparkles size={12} /> DGFT IEC: ABGFR9238L
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-4 text-[#fecaca]">
          <span className="text-[#fde68a]/90 font-medium">IGI Natural Diamonds · BIS 916 Gold</span>
          <span>|</span>
          <a href="tel:+918178799197" className="hover:text-white transition font-medium">+91 81787 99197</a>
          <span>|</span>
          <button onClick={() => setWholesaleOpen(true)} className="hover:text-white transition">B2B / Export</button>
        </div>
      </div>

      {/* Main Crisp White Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#f1e4e4] shadow-2xs">
        <div className="h-[78px] px-[5%] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-[#881337]" onClick={() => setMenu(!menu)} aria-label="Menu">
              <Menu size={22} />
            </button>
            <Link to="/" className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-luxury text-2xl md:text-[28px] tracking-[4px] font-bold text-[#7f1d1d] leading-none">
                  RICHA
                </span>
                <span className="w-2 h-2 rounded-full bg-[#b91c1c]" />
              </div>
              <small className="text-[7px] md:text-[8px] tracking-[3px] mt-1 text-[#9f7035] font-semibold uppercase">
                DIAMOND &amp; JEWELLERY
              </small>
            </Link>
          </div>

          <div className="hidden md:flex items-center flex-1 max-w-md bg-[#fdf9f9] border border-[#ebdada] focus-within:border-[#881337] rounded-full px-4 py-2 transition">
            <Search size={15} className="text-[#991b1b] mr-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for Rings, Solitaires, Necklaces, Earrings..."
              className="flex-1 bg-transparent text-xs text-[#1f1414] placeholder-[#947c7c] outline-none"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}>
                <X size={14} className="text-[#785e5e] hover:text-[#7f1d1d]" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-5 text-[#7f1d1d]">
            <button
              onClick={() => setAuthOpen(true)}
              className="flex flex-col items-center hover:text-[#b91c1c] transition"
              title={user ? user.name : 'Account'}
            >
              <User size={19} />
              <span className="text-[9px] mt-0.5 font-medium text-[#3d2929]">
                {user ? user.name.split(' ')[0] : 'Account'}
              </span>
            </button>
            <button
              onClick={() => setOrdersOpen(true)}
              className="flex flex-col items-center hover:text-[#b91c1c] transition"
              title="My Orders"
            >
              <Package size={19} />
              <span className="text-[9px] mt-0.5 font-medium text-[#3d2929]">Orders</span>
            </button>
            <button
              onClick={() => setCartOpen(true)}
              className="relative flex flex-col items-center hover:text-[#b91c1c] transition"
              title="Shopping Bag"
            >
              <ShoppingBag size={19} />
              <span className="text-[9px] mt-0.5 font-medium text-[#3d2929]">Bag</span>
              {totalBagCount > 0 && (
                <span className="absolute -top-1.5 right-0 bg-[#991b1b] text-white font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow">
                  {totalBagCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Sub-Navbar with Category Links + Verified Credential Chip */}
        <nav className={`${menu ? 'flex' : 'hidden'} lg:flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-[5%] py-2.5 bg-[#fdfafa] border-t border-[#f3e8e8] text-[11px] font-medium tracking-[1.2px] text-[#3d2626]`}>
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
            <a href="#collections" onClick={() => setMenu(false)} className="hover:text-[#991b1b] transition">SOLITAIRES</a>
            <a href="#catalog" onClick={() => setMenu(false)} className="hover:text-[#991b1b] transition">RINGS</a>
            <a href="#catalog" onClick={() => setMenu(false)} className="hover:text-[#991b1b] transition">EARRINGS</a>
            <a href="#catalog" onClick={() => setMenu(false)} className="hover:text-[#991b1b] transition">NECKLACES &amp; PENDANTS</a>
            <a href="#catalog" onClick={() => setMenu(false)} className="hover:text-[#991b1b] transition">BRACELETS &amp; BANGLES</a>
            <a href="#story" onClick={() => setMenu(false)} className="hover:text-[#991b1b] transition">CERTIFICATIONS</a>
            <button onClick={() => { setMenu(false); setWholesaleOpen(true); }} className="text-left text-[#991b1b] font-semibold hover:underline">
              WHOLESALE &amp; EXPORT
            </button>
          </div>

          <a
            href="#story"
            onClick={() => setMenu(false)}
            className="hidden xl:inline-flex items-center gap-1.5 text-[10px] tracking-[1px] bg-[#fdf2f2] text-[#7f1d1d] border border-[#f5d0d0] px-3 py-1 rounded-full font-semibold hover:bg-[#fce7e7] transition"
          >
            <ShieldCheck size={12} className="text-[#991b1b]" /> REGD. &amp; ISO CERTIFIED · RICHA LIFESTYLE RETAIL
          </a>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet context={{ handleAddToCart, searchQuery, onOpenWholesale: () => setWholesaleOpen(true) }} />
      </main>

      {/* Deep Crimson Footer with Official GSTIN, ISO 9001:2015 & IEC Credentials */}
      <footer className="bg-[#3b0a0e] text-white border-t-4 border-[#d4a853] pt-16 pb-8 px-[6%]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-luxury text-2xl tracking-[5px] font-bold text-white">RICHA</h2>
              <span className="w-2 h-2 rounded-full bg-[#d4a853]" />
            </div>
            <p className="text-[8px] tracking-[3px] mt-1.5 mb-3 text-[#f3d494] font-semibold">DIAMOND &amp; JEWELLERY</p>
            <p className="text-[11px] text-[#fde68a] font-medium mb-2">
              A Unit of RICHA LIFESTYLE RETAIL
            </p>
            <p className="text-xs text-[#e5caca] leading-relaxed">
              Certified fine diamond &amp; gold jewellery for retail, bridal, wholesale, and international export.
            </p>
            <div className="mt-4 flex flex-col gap-1.5 text-[10px] text-[#fde68a] bg-white/5 p-3 rounded-xl border border-white/10">
              <span className="flex items-center gap-1.5"><ShieldCheck size={13} /> GSTIN: <strong>09ABGFR9238L1ZG</strong></span>
              <span className="flex items-center gap-1.5"><Award size={13} /> ISO 9001:2015: <strong>QSR/QR/2604425028</strong></span>
              <span className="flex items-center gap-1.5"><Sparkles size={13} /> DGFT IEC: <strong>ABGFR9238L</strong></span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-[10px] tracking-[2px] text-[#f3d494] mb-1 uppercase font-semibold">SHOP JEWELLERY</h4>
            <a href="#collections" className="text-xs text-[#f2dede] hover:text-white transition">Diamond Rings</a>
            <a href="#collections" className="text-xs text-[#f2dede] hover:text-white transition">Necklaces &amp; Sets</a>
            <a href="#collections" className="text-xs text-[#f2dede] hover:text-white transition">Earrings &amp; Studs</a>
            <a href="#collections" className="text-xs text-[#f2dede] hover:text-white transition">Bracelets &amp; Bangles</a>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-[10px] tracking-[2px] text-[#f3d494] mb-1 uppercase font-semibold">CORPORATE &amp; DELIGHT</h4>
            <button onClick={() => setOrdersOpen(true)} className="text-left text-xs text-[#f2dede] hover:text-white transition">Track Your Order</button>
            <button onClick={() => setWholesaleOpen(true)} className="text-left text-xs text-[#f2dede] hover:text-white transition">Wholesale &amp; Export Enquiries</button>
            <a href="#story" className="text-xs text-[#f2dede] hover:text-white transition">ISO &amp; IGI Certifications</a>
            <a href="mailto:hiteh20rj@gmail.com" className="text-xs text-[#f2dede] hover:text-white transition">Customer Concierge</a>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-[10px] tracking-[2px] text-[#f3d494] mb-1 uppercase font-semibold">OFFICES &amp; CONTACT</h4>
            <div className="flex items-start gap-2.5 text-xs text-[#f2dede] leading-relaxed">
              <MapPin size={15} className="text-[#f3d494] shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Boutique:</strong> Office No. 12105, 12th Floor, Gaur City Mall, Greater Noida West, UP
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-[#e5caca] leading-relaxed">
              <MapPin size={15} className="text-[#f3d494] shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Regd. Office:</strong> H. No. 44, Shiv Shakti Vihar, Sahibabad, Ghaziabad, UP – 201005
              </span>
            </div>
            <a href="tel:+918178799197" className="flex items-center gap-2.5 text-xs text-[#f2dede] hover:text-white transition">
              <Phone size={14} className="text-[#f3d494] shrink-0" />
              <span>+91 81787 99197</span>
            </a>
            <a href="mailto:hiteh20rj@gmail.com" className="flex items-center gap-2.5 text-xs text-[#f2dede] hover:text-white transition">
              <Mail size={14} className="text-[#f3d494] shrink-0" />
              <span>hiteh20rj@gmail.com</span>
            </a>
            <div className="flex items-center gap-2.5 text-xs text-[#f2dede]">
              <Clock size={14} className="text-[#f3d494] shrink-0" />
              <span>Mon – Sun: 11:00 AM – 6:00 PM</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-white/10 pt-6 mt-10 text-[10px] text-[#d4b2b2] flex flex-wrap justify-between gap-2">
          <span>{'\u00A9'} 2026 Richa Lifestyle Retail (Richa Diamond &amp; Jewellery). All Rights Reserved.</span>
          <span>GSTIN: 09ABGFR9238L1ZG &middot; ISO 9001:2015 Certified &middot; IEC: ABGFR9238L</span>
        </div>
      </footer>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} user={user} setUser={setUser} />
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        updateQty={updateQty}
        removeItem={removeItem}
        clearCart={() => setCart([])}
        user={user}
      />
      <WholesaleModal isOpen={wholesaleOpen} onClose={() => setWholesaleOpen(false)} />
      <MyOrdersModal isOpen={ordersOpen} onClose={() => setOrdersOpen(false)} user={user} />
    </div>
  );
}

