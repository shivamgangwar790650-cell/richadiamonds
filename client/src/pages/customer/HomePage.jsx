import { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ChevronRight, Gem, ShoppingBag, X, ShieldCheck, RefreshCw,
  Award, Truck, Sparkles, Eye, Rotate3d, Heart, CheckCircle2, Play, Pause, Volume2, VolumeX
} from 'lucide-react';
import api from '../../services/api';

const categories = [
  { name: 'All', label: 'All Designs', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500' },
  { name: 'Diamond Rings', label: 'Rings', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500' },
  { name: 'Necklaces', label: 'Necklaces', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500' },
  { name: 'Earrings', label: 'Earrings', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500' },
  { name: 'Bracelets', label: 'Bracelets', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=500' }
];

const heroVideos = [
  {
    title: 'The Royal Solitaire Edit',
    subtitle: 'Hand-selected IGI certified natural diamonds set in 18K rose & yellow gold.',
    src: 'https://videos.pexels.com/video-files/6153453/6153453-uhd_2560_1440_25fps.mp4',
    poster: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600'
  },
  {
    title: 'Bridal Crimson & Gold',
    subtitle: 'Minimalist heirloom craftsmanship designed for your most unforgettable moments.',
    src: 'https://videos.pexels.com/video-files/8100350/8100350-uhd_2560_1440_25fps.mp4',
    poster: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1600'
  }
];

function ProductCard3D({ product, onQuickView, onAddToCart }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [liked, setLiked] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 12,
      ry: (x - 0.5) * 14,
      gx: Math.round(x * 100),
      gy: Math.round(y * 100)
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  return (
    <div className="card-3d-stage group">
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
        }}
        className="card-3d-inner bg-white rounded-2xl border border-[#f0e4e4] hover:border-[#991b1b] hover:shadow-[0_22px_45px_-15px_rgba(127,29,29,0.18)] overflow-hidden flex flex-col justify-between relative"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.45), transparent 60%)`
          }}
        />

        <div
          onClick={() => onQuickView(product)}
          className="relative aspect-square bg-gradient-to-b from-[#fdfafa] to-[#f7efef] overflow-hidden cursor-pointer"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />

          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
            <span className="bg-[#7f1d1d]/90 backdrop-blur-xs text-[#fde68a] text-[9px] font-semibold tracking-[1px] px-2.5 py-1 rounded-full uppercase">
              {product.diamondCarat || 'IGI Certified'}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
            className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-[#7f1d1d] hover:scale-110 transition"
            aria-label="Wishlist"
          >
            <Heart size={15} className={liked ? 'fill-[#b91c1c] text-[#b91c1c]' : ''} />
          </button>

          <div className="absolute bottom-3 inset-x-3 flex justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-20">
            <span className="bg-white/95 backdrop-blur-md text-[#7f1d1d] border border-[#ebd8d8] px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[1px] flex items-center gap-1.5 shadow-md">
              <Rotate3d size={13} className="text-[#991b1b]" /> 3D QUICK VIEW
            </span>
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-base font-bold text-[#1f1414]">
                {'\u20B9'}{Number(product.price).toLocaleString('en-IN')}
              </p>
              <span className="text-[10px] text-emerald-700 font-medium">In Stock</span>
            </div>
            <h3
              onClick={() => onQuickView(product)}
              className="text-xs font-medium text-[#4a3232] hover:text-[#7f1d1d] mt-1 line-clamp-1 cursor-pointer"
            >
              {product.name}
            </h3>
            <p className="text-[10px] text-[#8a6d6d] mt-0.5">{product.metal}</p>
          </div>

          <div className="mt-3.5 pt-3 border-t border-[#f5ebeb] flex items-center gap-2">
            <button
              onClick={() => onAddToCart({ ...product, selectedSize: 'Standard' })}
              className="flex-1 bg-[#7f1d1d] hover:bg-[#991b1b] text-white py-2.5 rounded-lg text-[10px] font-semibold tracking-[1.2px] uppercase transition flex items-center justify-center gap-1.5"
            >
              <ShoppingBag size={13} /> Add to Bag
            </button>
            <button
              onClick={() => onQuickView(product)}
              className="p-2.5 rounded-lg border border-[#ebd8d8] hover:border-[#7f1d1d] text-[#7f1d1d] transition"
              title="Inspect Details"
            >
              <Eye size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { handleAddToCart, searchQuery, onOpenWholesale } = useOutletContext();
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [activeProduct, setActiveProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [zoom3d, setZoom3d] = useState(false);
  const [loading, setLoading] = useState(true);

  // Hero Video Controls
  const [videoIdx, setVideoIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef(null);

  useEffect(() => {
    fetchCatalog();
  }, [selectedCategory, searchQuery]);

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchQuery?.trim()) params.search = searchQuery.trim();
      const res = await api.get('/products', { params });
      if (res.data.success) setProducts(res.data.products);
    } catch (err) {
      console.error('Catalog error:', err);
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return 0;
  });

  const currentHero = heroVideos[videoIdx];

  return (
    <>
      {/* Minimalistic Luxury Crimson Red + Full-Bleed Jewellery Hero Video Banner */}
      <section className="relative overflow-hidden bg-[#2b0609] text-white min-h-[560px] lg:min-h-[640px] flex items-center px-[6%] py-16">
        {/* Background Autoplay Video */}
        <video
          ref={videoRef}
          key={currentHero.src}
          src={currentHero.src}
          poster={currentHero.poster}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />

        {/* Minimal Crimson-Noir Gradient Veil for Crisp Text Legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#2b0609]/95 via-[#450a0f]/75 to-[#2b0609]/40" />

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full text-[10px] tracking-[2.2px] text-[#fde68a] uppercase font-semibold">
              <Sparkles size={13} /> Minimalist Fine Jewellery Film &middot; 2026
            </div>

            <h1 className="font-luxury text-4xl sm:text-5xl lg:text-[58px] leading-[1.1] font-normal tracking-tight">
              {currentHero.title.split(' ')[0]}{' '}
              <span className="text-[#f3d494] italic">
                {currentHero.title.split(' ').slice(1).join(' ')}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-[#f5dada] max-w-lg leading-relaxed">
              {currentHero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 bg-[#991b1b] hover:bg-[#b91c1c] text-white font-semibold px-7 py-3.5 rounded-full text-[11px] tracking-[1.8px] uppercase transition shadow-lg border border-[#f3d494]/30"
              >
                Shop Collection <ChevronRight size={16} />
              </a>
              <button
                onClick={onOpenWholesale}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white px-6 py-3.5 rounded-full text-[11px] tracking-[1.5px] uppercase transition"
              >
                Book Boutique Visit
              </button>
            </div>

            {/* Video Reel Switcher & Play/Mute Controls */}
            <div className="flex items-center gap-3 pt-4">
              <button
                type="button"
                onClick={togglePlay}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition"
                title={isPlaying ? 'Pause Video' : 'Play Video'}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
              <div className="flex items-center gap-2 ml-2">
                {heroVideos.map((v, i) => (
                  <button
                    key={v.title}
                    type="button"
                    onClick={() => { setVideoIdx(i); setIsPlaying(true); }}
                    className={`h-1.5 rounded-full transition-all ${
                      videoIdx === i ? 'w-8 bg-[#f3d494]' : 'w-3 bg-white/40 hover:bg-white/70'
                    }`}
                    aria-label={`Reel ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Floating 3D Solitaire Card over Video */}
          <div className="lg:col-span-5 hidden lg:flex justify-end card-3d-stage">
            <div className="animate-float-3d w-full max-w-sm rounded-3xl p-3.5 bg-white/10 border border-white/20 backdrop-blur-md shadow-[0_30px_70px_rgba(0,0,0,0.5)]">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#1f0608]">
                <img
                  src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=900"
                  alt="3D Solitaire Showcase"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-[#7f1d1d]/90 backdrop-blur-md text-[#fde68a] px-3 py-1 rounded-full text-[9px] font-semibold flex items-center gap-1.5 border border-[#f3d494]/30">
                  <Rotate3d size={12} /> 360° 3D STUDIO
                </div>
              </div>
              <div className="mt-3.5 flex items-center justify-between px-1">
                <div>
                  <p className="text-[9px] uppercase tracking-[1.8px] text-[#f3d494]">Signature Edit</p>
                  <p className="font-luxury text-base text-white">Crimson Solitaire Ring</p>
                </div>
                <a
                  href="#catalog"
                  className="bg-white text-[#7f1d1d] px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-[1px] hover:bg-[#fde68a] transition"
                >
                  Explore
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Circular Category Rail */}
      <section className="py-12 px-[6%] bg-[#fdfafa] border-b border-[#f0e4e4]" id="collections">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-7">
            <div>
              <h2 className="font-luxury text-2xl sm:text-3xl text-[#1f1414]">Shop By Category</h2>
              <p className="text-xs text-[#785e5e] mt-1">Select a silhouette to explore live certified designs</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
            {categories.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`group flex flex-col items-center p-4 rounded-2xl border transition-all ${
                    active
                      ? 'bg-[#7f1d1d] text-white border-[#7f1d1d] shadow-lg -translate-y-1'
                      : 'bg-white text-[#1f1414] border-[#f0e4e4] hover:border-[#991b1b] hover:shadow-md'
                  }`}
                >
                  <div className={`w-20 h-20 rounded-full overflow-hidden border-2 mb-3 ${active ? 'border-[#fde68a]' : 'border-[#f5ebeb]'}`}>
                    <img
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-xs font-semibold tracking-[0.5px]">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main 3D Product Catalog Grid */}
      <section className="py-14 px-[6%] max-w-7xl mx-auto" id="catalog">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-[#f0e4e4]">
          <div>
            <p className="text-[10px] tracking-[2px] text-[#991b1b] font-bold uppercase">
              {selectedCategory === 'All' ? 'Complete Collection' : selectedCategory}
            </p>
            <h2 className="font-luxury text-2xl sm:text-3xl text-[#1f1414] mt-0.5">
              Curated Fine Jewellery <span className="text-sm font-sans font-normal text-[#785e5e]">({sortedProducts.length} Designs)</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs text-[#785e5e]">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-[#ebd8d8] rounded-lg px-3 py-2 text-xs text-[#1f1414] bg-white outline-none"
            >
              <option value="featured">Featured Designs</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-80 rounded-2xl bg-[#f9f3f3] animate-pulse" />
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="text-center py-20 bg-[#fdfafa] rounded-2xl border border-[#f0e4e4]">
            <Gem size={36} className="mx-auto text-[#991b1b] mb-3" />
            <h3 className="font-luxury text-xl text-[#1f1414]">No Jewellery Found</h3>
            <p className="text-xs text-[#785e5e] mt-1">Try resetting your category filter or search term.</p>
            <button
              onClick={() => setSelectedCategory('All')}
              className="mt-4 bg-[#7f1d1d] text-white px-5 py-2.5 rounded-lg text-xs font-semibold"
            >
              View All Designs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedProducts.map(product => (
              <ProductCard3D
                key={product._id}
                product={product}
                onQuickView={(p) => { setActiveProduct(p); setSelectedSize('Standard'); setZoom3d(false); }}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* Minimal Luxury Trust Strip */}
      <section className="py-16 px-[6%] bg-[#fdfafa] border-t border-[#f0e4e4]" id="story">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-[10px] tracking-[2.5px] text-[#991b1b] font-bold uppercase">THE RICHA PROMISE</p>
            <h2 className="font-luxury text-3xl text-[#1f1414] mt-1">Crafted With Uncompromising Purity</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-[#f0e4e4] shadow-2xs">
              <Award size={26} className="text-[#991b1b] mb-3" />
              <h4 className="font-semibold text-sm text-[#1f1414]">100% Certified Jewellery</h4>
              <p className="text-xs text-[#785e5e] mt-1.5 leading-relaxed">
                Every solitaire and diamond creation comes with official IGI / GIA lab grading &amp; BIS 916 hallmarking.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-[#f0e4e4] shadow-2xs">
              <RefreshCw size={26} className="text-[#991b1b] mb-3" />
              <h4 className="font-semibold text-sm text-[#1f1414]">Lifetime Exchange &amp; Buyback</h4>
              <p className="text-xs text-[#785e5e] mt-1.5 leading-relaxed">
                Upgrade your jewellery anytime with transparent gold and diamond exchange valuation.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-[#f0e4e4] shadow-2xs">
              <Truck size={26} className="text-[#991b1b] mb-3" />
              <h4 className="font-semibold text-sm text-[#1f1414]">100% Insured Transit</h4>
              <p className="text-xs text-[#785e5e] mt-1.5 leading-relaxed">
                Tamper-proof vault packaging with complimentary insured doorstep delivery across India.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-[#f0e4e4] shadow-2xs">
              <ShieldCheck size={26} className="text-[#991b1b] mb-3" />
              <h4 className="font-semibold text-sm text-[#1f1414]">Gaur City Mall Boutique</h4>
              <p className="text-xs text-[#785e5e] mt-1.5 leading-relaxed">
                Visit Office No. 12105, 12th Floor, Gaur City Mall, Greater Noida West (11 AM – 6 PM).
              </p>
            </div>
          </div>
          <div className="mt-8 bg-white p-6 rounded-2xl border border-[#ebd8d8] flex flex-wrap items-center justify-between gap-4 shadow-2xs">
            <div>
              <p className="text-[10px] tracking-[2px] text-[#991b1b] font-bold uppercase">VERIFIED CORPORATE CREDENTIALS &middot; RICHA LIFESTYLE RETAIL</p>
              <p className="text-xs text-[#4a3232] mt-1">
                Registered Indian Partnership Enterprise &middot; Authorized for Domestic Retail, Wholesale &amp; Global Gems/Jewellery Export
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 text-[10px] font-semibold">
              <span className="px-3 py-1.5 rounded-full bg-[#fdf2f2] text-[#7f1d1d] border border-[#f5d0d0]">GSTIN: 09ABGFR9238L1ZG</span>
              <span className="px-3 py-1.5 rounded-full bg-[#fefce8] text-[#854d0e] border border-[#fef08a]">ISO 9001:2015 (QSR/QR/2604425028)</span>
              <span className="px-3 py-1.5 rounded-full bg-[#f0fdf4] text-[#166534] border border-[#bbf7d0]">DGFT IEC: ABGFR9238L</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D Quick-View & Size Customizer Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setActiveProduct(null)}>
          <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 border border-[#f0e4e4]" onClick={e => e.stopPropagation()}>
            <div className="relative bg-gradient-to-b from-[#fdfafa] to-[#f5eaea] flex items-center justify-center p-6">
              <img
                src={activeProduct.image}
                alt={activeProduct.name}
                onClick={() => setZoom3d(!zoom3d)}
                className={`w-full max-h-80 object-contain rounded-xl cursor-zoom-in transition-transform duration-500 ${
                  zoom3d ? 'scale-125 rotate-3' : 'hover:scale-105'
                }`}
              />
              <button
                type="button"
                onClick={() => setZoom3d(!zoom3d)}
                className="absolute bottom-4 left-4 bg-white/95 text-[#7f1d1d] px-3 py-1.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5 shadow"
              >
                <Rotate3d size={13} className="text-[#991b1b]" /> {zoom3d ? 'Reset 3D Zoom' : '3D Inspect Zoom'}
              </button>
            </div>

            <div className="p-7 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold tracking-[2px] text-[#991b1b] uppercase">
                    {activeProduct.category}
                  </span>
                  <button onClick={() => setActiveProduct(null)} className="text-[#785e5e] hover:text-[#1f1414]">
                    <X size={20} />
                  </button>
                </div>

                <h3 className="font-luxury text-2xl text-[#1f1414] mt-1">{activeProduct.name}</h3>
                <p className="text-2xl font-bold text-[#1f1414] mt-2">
                  {'\u20B9'}{Number(activeProduct.price).toLocaleString('en-IN')}
                  <span className="text-[11px] font-normal text-[#785e5e] ml-2">(Incl. of all taxes)</span>
                </p>

                <div className="mt-4 p-3 rounded-xl bg-[#fdfafa] border border-[#f0e4e4] text-xs space-y-1 text-[#4a3232]">
                  <p><strong>Metal Purity:</strong> {activeProduct.metal}</p>
                  <p><strong>Diamond Spec:</strong> {activeProduct.diamondCarat}</p>
                </div>

                {activeProduct.description && (
                  <p className="text-xs text-[#785e5e] mt-3 leading-relaxed">{activeProduct.description}</p>
                )}

                <div className="mt-4">
                  <label className="block text-[10px] font-bold uppercase tracking-[1.5px] text-[#1f1414] mb-2">
                    Select Size / Fit
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Standard', '12', '14', '16', '18'].map(sz => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                          selectedSize === sz
                            ? 'bg-[#7f1d1d] text-white border-[#7f1d1d]'
                            : 'bg-white text-[#1f1414] border-[#ebd8d8] hover:border-[#7f1d1d]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#f0e4e4] space-y-2.5">
                <button
                  onClick={() => {
                    handleAddToCart({ ...activeProduct, selectedSize });
                    setActiveProduct(null);
                  }}
                  className="w-full bg-[#7f1d1d] hover:bg-[#991b1b] text-white py-3.5 rounded-xl text-xs font-bold tracking-[1.5px] uppercase transition flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={15} /> Add to Shopping Bag
                </button>
                <p className="text-[10px] text-center text-[#785e5e] flex items-center justify-center gap-1">
                  <CheckCircle2 size={12} className="text-emerald-600" /> Ships with IGI Certificate &amp; BIS Hallmark
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

