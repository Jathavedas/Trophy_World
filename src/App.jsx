import React, { useState, useEffect, useMemo } from 'react';
import api from './api/axios';
import { Search, MapPin, Phone, Clock, ArrowUpDown, Send, ChevronRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from './assets/logo.png';

// --- PREMIUM HERO CAROUSEL COMPONENT ---
const HeroCarousel = () => {
  const [current, setCurrent] = useState(0);

  const slides = [
    {
      image: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80",
      title: "Crafting Victories.",
      subtitle: "Alappuzha's premier destination for bespoke trophies and medals."
    },
    {
      image: "https://images.unsplash.com/photo-1589487391730-58f20eb2c308?auto=format&fit=crop&q=80",
      title: "Corporate Excellence.",
      subtitle: "Premium mementos designed to honor professional achievements."
    },
    {
      image: "https://images.unsplash.com/photo-1614030424754-24d1fbf48f2e?auto=format&fit=crop&q=80",
      title: "Sports Triumphs.",
      subtitle: "Celebrate the spirit of the game with our custom sports awards."
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative h-[clamp(400px,70vh,700px)] w-full overflow-hidden bg-zinc-900">
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 flex flex-col justify-center items-center text-center px-[5%] bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(24,24,27,0.4), rgba(24,24,27,0.9)), url(${slides[current].image})`,
          }}
        >
          <motion.h2
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-[clamp(40px,8vw,80px)] mb-4 font-['Playfair_Display',serif] text-white font-bold drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
          >
            {slides[current].title}
          </motion.h2>
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-zinc-200 max-w-[700px] text-[clamp(16px,2vw,22px)] leading-relaxed drop-shadow-md"
          >
            {slides[current].subtitle}
          </motion.p>

          <motion.a
            href="#catalogue"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="mt-10 inline-flex items-center gap-2 bg-[#c5a059] text-white no-underline px-9 py-4 rounded-full font-bold text-base shadow-[0_10px_25px_rgba(197,160,89,0.4)] hover:bg-[#b08d4f] transition-colors"
          >
            View Collection <ChevronRight size={20} />
          </motion.a>
        </motion.div>
      </AnimatePresence>

      {/* Carousel Controls */}
      <div className="absolute bottom-8 inset-x-0 flex justify-center gap-3 z-10">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-2.5 rounded-full border-none cursor-pointer transition-all duration-400 ease-[cubic-bezier(0.25,0.8,0.25,1)] ${idx === current ? 'w-8 bg-[#c5a059]' : 'w-2.5 bg-white/40 hover:bg-white/60'
              }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
const CatalogueApp = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Filter & Sort States
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('none');
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories')
        ]);
        setProducts(prodRes.data);
        setCategories([{ _id: 'all', name: 'Complete Collection', slug: 'all' }, ...catRes.data]);
      } catch (err) {
        console.error("Failed to load catalogue data", err);
      } finally {
        setTimeout(() => setLoading(false), 1200); // Artificial delay to show off skeletons
      }
    };
    loadData();
  }, []);

  const processedProducts = useMemo(() => {
    let result = products;
    if (search) {
      result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()));
    }
    if (activeCategory !== 'all') {
      result = result.filter(p => p.category === activeCategory);
    }
    result = [...result].sort((a, b) => {
      const priceA = a.variations[0]?.cataloguePrice || 0;
      const priceB = b.variations[0]?.cataloguePrice || 0;
      if (sortOrder === 'low') return priceA - priceB;
      if (sortOrder === 'high') return priceB - priceA;
      return 0;
    });
    return result;
  }, [products, search, activeCategory, sortOrder]);

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans scroll-smooth">

      {/* --- GLASSMORPHISM NAVIGATION --- */}
      <nav className="fixed top-0 w-full z-50 bg-zinc-900/85 backdrop-blur-md border-b border-white/5 transition-all">
        <div className="flex justify-between items-center max-w-7xl mx-auto px-[5%] py-4">
          <div className="flex items-center gap-3 text-white">
            <img src={logo} alt="Trophy World Logo" className="h-10 w-auto object-contain" />
            <h1 className="m-0 text-[clamp(18px,2.5vw,24px)] tracking-[2px] font-['Playfair_Display',serif]">
              TROPHY WORLD
            </h1>
          </div>

          <div className="hidden md:flex gap-8 items-center">
            <a href="#catalogue" className="text-zinc-200 no-underline text-sm font-semibold tracking-wide hover:text-[#c5a059] transition-colors">COLLECTION</a>
            <a href="#visit" className="bg-[#c5a059] text-zinc-900 no-underline text-sm font-bold tracking-wide px-6 py-2.5 rounded-full hover:scale-105 transition-transform">VISIT STORE</a>
          </div>

          <button
            className="md:hidden block bg-transparent border-none text-white cursor-pointer p-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-zinc-900/98 px-[5%] md:hidden"
            >
              <a href="#catalogue" onClick={() => setIsMobileMenuOpen(false)} className="block text-white no-underline py-5 border-b border-zinc-800 text-lg font-['Playfair_Display',serif]">Explore Collection</a>
              <a href="#visit" onClick={() => setIsMobileMenuOpen(false)} className="block text-[#c5a059] no-underline py-5 text-lg font-['Playfair_Display',serif]">Get Directions</a>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <div className="pt-[72px]">
        <HeroCarousel />
      </div>

      {/* --- FLUID DIGITAL CATALOGUE --- */}
      <section id="catalogue" className="py-[clamp(40px,8vw,80px)] px-[5%] max-w-7xl mx-auto">

        {/* Dynamic Category Pills */}
        <div className="flex gap-4 overflow-x-auto pb-5 mb-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {(loading ? Array.from({ length: 4 }, (_, i) => ({ _id: `loading-cat-${i}`, name: 'Loading...', slug: 'load' })) : categories).map((cat, idx) => (<button
            key={cat._id || idx}
            onClick={() => !loading && setActiveCategory(cat.slug)}
            className={`px-7 py-3 rounded-full font-semibold text-sm whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
                ${loading ? 'bg-zinc-200 text-transparent animate-pulse border-none' :
                activeCategory === cat.slug
                  ? 'bg-zinc-900 text-[#c5a059] border-none shadow-[0_10px_20px_-5px_rgba(0,0,0,0.2)]'
                  : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50'}`}
          >
            {cat.name}
          </button>
          ))}
        </div>

        {/* Responsive Search & Sort Controls */}
        <div className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5 mb-12 bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <input
              type="text"
              placeholder="Search by name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full py-4 pr-4 pl-12 rounded-xl border-2 border-zinc-100 bg-zinc-50 outline-none text-base transition-colors focus:border-[#c5a059]"
            />
          </div>

          <div className="flex items-center gap-3 px-4 md:border-l-2 border-zinc-100 pt-4 md:pt-0 border-t-2 md:border-t-0 mt-2 md:mt-0">
            <ArrowUpDown size={20} className="text-[#c5a059]" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full border-none bg-transparent font-semibold text-zinc-700 cursor-pointer outline-none text-base py-4 appearance-none"
            >
              <option value="none">Sort: Featured Items</option>
              <option value="low">Price: Lowest First</option>
              <option value="high">Price: Highest First</option>
            </select>
          </div>
        </div>

        {/* Product Grid / Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[clamp(20px,3vw,40px)]">
            {Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
          </div>
        ) : processedProducts.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 px-5 bg-white rounded-3xl border-2 border-dashed border-zinc-200">
            <h3 className="text-zinc-900 text-[clamp(20px,3vw,28px)] mb-4 font-['Playfair_Display',serif]">No treasures found</h3>
            <p className="text-zinc-500 text-base mb-6">Adjust your filters to discover our collection.</p>
            <button
              onClick={() => { setSearch(''); setActiveCategory('all'); }}
              className="px-8 py-3.5 bg-zinc-900 text-[#c5a059] rounded-xl font-bold text-sm hover:scale-105 transition-transform"
            >
              Reset Collection
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[clamp(20px,3vw,40px)]">
            <AnimatePresence>
              {processedProducts.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* --- PREMIUM SHOP LOCATION SECTION --- */}
      <section id="visit" className="bg-white py-[clamp(60px,8vw,100px)] px-[5%] border-t border-zinc-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-[clamp(40px,6vw,60px)]">
            <h2 className="font-['Playfair_Display',serif] text-[clamp(32px,5vw,48px)] text-zinc-900 mb-5 font-bold">Experience Excellence</h2>
            <p className="text-zinc-600 max-w-2xl mx-auto text-[clamp(16px,2vw,18px)] leading-relaxed">
              Visit our Alappuzha showroom to feel the weight, quality, and brilliance of our awards in person. Our experts await to assist you.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 bg-zinc-50 rounded-3xl overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.06)] border border-zinc-100">
            <div className="p-[clamp(30px,5vw,60px)]">
              <InfoBlock icon={<MapPin size={28} />} title="Showroom Address" desc={<>Trophy World<br />Alappuzha, Kerala<br />India</>} />
              <InfoBlock icon={<Clock size={28} />} title="Business Hours" desc={<>Monday - Saturday<br />9:00 AM - 7:00 PM</>} />
              <InfoBlock icon={<Phone size={28} />} title="Direct Contact" desc={<>+91 93945 50180<br />Call or WhatsApp for immediate assistance</>} isLast={true} />
            </div>

            <div className="h-full min-h-[400px] w-full bg-zinc-200">
              <iframe
                title="Trophy World Location"
                src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d983.7815695856784!2d76.34282698280339!3d9.49774480897498!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b0884605ef56f29%3A0x2bfc285f0c9790e5!2sSaradas%20Complex!5e0!3m2!1sen!2sin!4v1777988066906!5m2!1sen!2sin"
                className="w-full h-full border-0 contrast-125 saturate-110"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-zinc-900 py-10 px-[5%] text-center border-t-4 border-[#c5a059]">
        <img src={logo} alt="Trophy World Logo" className="h-12 w-auto object-contain mb-4 inline-block" />
        <p className="m-0 text-zinc-400 text-sm tracking-wider uppercase">© 2026 TROPHY WORLD KERALA. CRAFTED FOR CHAMPIONS.</p>
      </footer>
    </div>
  );
};

// --- SUB-COMPONENTS ---

const InfoBlock = ({ icon, title, desc, isLast }) => (
  <div className={`flex items-start gap-6 ${isLast ? 'mb-0' : 'mb-10'}`}>
    <div className="bg-zinc-900 p-4 rounded-2xl text-[#c5a059] shadow-md">{icon}</div>
    <div>
      <h4 className="m-0 mb-2 text-xl text-zinc-900 font-bold font-['Playfair_Display',serif]">{title}</h4>
      <p className="m-0 text-zinc-600 leading-relaxed text-[15px]">{desc}</p>
    </div>
  </div>
);

const ProductSkeleton = () => (
  <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-zinc-100 flex flex-col h-full min-h-[420px] animate-pulse">
    <div className="w-full h-72 bg-zinc-200"></div>
    <div className="p-8 flex-1 flex flex-col gap-4">
      <div className="h-6 bg-zinc-200 rounded-md w-3/4"></div>
      <div className="space-y-2 mb-6">
        <div className="h-3 bg-zinc-100 rounded w-full"></div>
        <div className="h-3 bg-zinc-100 rounded w-5/6"></div>
      </div>
      <div className="mt-auto flex justify-between items-end">
        <div className="space-y-2">
          <div className="h-3 bg-zinc-100 rounded w-16"></div>
          <div className="h-8 bg-zinc-200 rounded w-24"></div>
        </div>
        <div className="h-12 w-32 bg-zinc-200 rounded-xl"></div>
      </div>
    </div>
  </div>
);

const ProductCard = ({ product }) => {
  const sizeOrder = { xs: 1, s: 2, m: 3, l: 4, xl: 5 };
  const sortedVariations = useMemo(() => {
    return [...product.variations].sort((a, b) => (sizeOrder[a.size.toLowerCase()] || 99) - (sizeOrder[b.size.toLowerCase()] || 99));
  }, [product.variations]);

  const [selectedVariationIdx, setSelectedVariationIdx] = useState(0);
  const currentVariation = sortedVariations[selectedVariationIdx] || sortedVariations[0];
  const isInStock = currentVariation?.quantity > 0;
  const hasCustomized = !!product.customizedImageUrl;
  const [showCustomized, setShowCustomized] = useState(false);

  const handleWhatsAppOrder = () => {
    const phoneNumber = "918921137581";
    const sizeAdd = sortedVariations.length > 1 ? `\nSize: ${currentVariation?.size.toUpperCase()}` : '';
    const message = encodeURIComponent(`Hi Trophy World! 👋\n\nI saw the *${product.name}* on your digital catalogue.${sizeAdd}\nPrice: ₹${currentVariation?.cataloguePrice}\n\nI'm interested in ordering this.`);
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  const currentImage = showCustomized ? product.customizedImageUrl : product.imageUrl;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-3xl overflow-hidden shadow-sm border border-zinc-100 flex flex-col transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] group"
    >
      {/* Image Area */}
      <div className="w-full h-72 p-8 box-border bg-zinc-50 border-b border-zinc-100 flex items-center justify-center relative overflow-hidden">

        {/* Animated image swap */}
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImage}
            src={currentImage}
            alt={showCustomized ? `${product.name} – Customized` : product.name}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="max-w-full max-h-full object-contain z-0 transition-transform duration-500 group-hover:scale-110"
          />
        </AnimatePresence>

        {/* Stock badge */}
        <span className={`absolute top-5 right-5 text-[11px] font-extrabold px-4 py-2 rounded-full backdrop-blur-md shadow-sm z-10 
          ${isInStock ? 'bg-green-50/95 text-green-800' : 'bg-red-50/95 text-red-800'}`}>
          {isInStock ? 'AVAILABLE' : 'OUT OF STOCK'}
        </span>

        {/* Customized badge */}
        {hasCustomized && showCustomized && (
          <motion.span
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-5 left-5 text-[10px] font-extrabold px-3 py-1.5 rounded-full bg-amber-400/90 text-amber-900 backdrop-blur-md shadow-sm z-10 tracking-wide"
          >
            ✨ CUSTOMIZED
          </motion.span>
        )}

        {/* Arrow toggle buttons — only shown if customized image exists */}
        {hasCustomized && (
          <>
            <button
              onClick={() => setShowCustomized(false)}
              aria-label="Show original trophy"
              className={`absolute left-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 flex items-center justify-center rounded-full border transition-all duration-200 shadow-md
                ${!showCustomized
                  ? 'bg-zinc-900 border-zinc-900 text-[#c5a059] scale-110'
                  : 'bg-white/80 border-zinc-200 text-zinc-500 hover:bg-zinc-900 hover:text-[#c5a059] hover:border-zinc-900'
                }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>

            <button
              onClick={() => setShowCustomized(true)}
              aria-label="Show customized trophy"
              className={`absolute right-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 flex items-center justify-center rounded-full border transition-all duration-200 shadow-md
                ${showCustomized
                  ? 'bg-amber-400 border-amber-400 text-amber-900 scale-110'
                  : 'bg-white/80 border-zinc-200 text-zinc-500 hover:bg-amber-400 hover:text-amber-900 hover:border-amber-400'
                }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>

            {/* Dot indicator */}
            <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10">
              <button
                onClick={() => setShowCustomized(false)}
                aria-label="Original"
                className={`h-1.5 rounded-full transition-all duration-300 border-none cursor-pointer ${!showCustomized ? 'w-5 bg-zinc-900' : 'w-1.5 bg-zinc-300'}`}
              />
              <button
                onClick={() => setShowCustomized(true)}
                aria-label="Customized"
                className={`h-1.5 rounded-full transition-all duration-300 border-none cursor-pointer ${showCustomized ? 'w-5 bg-amber-400' : 'w-1.5 bg-zinc-300'}`}
              />
            </div>
          </>
        )}
      </div>

      <div className="p-8 flex-1 flex flex-col">
        <h3 className="m-0 mb-3 text-2xl font-bold text-zinc-900 font-['Playfair_Display',serif] leading-tight">
          {product.name}
        </h3>
        <p className="text-[15px] text-zinc-500 mb-5 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {sortedVariations.length > 1 && (
          <div className="mb-4">
            <span className="text-xs text-zinc-400 block uppercase font-bold tracking-wider mb-2">Available Sizes</span>
            <div className="flex flex-wrap gap-2">
              {sortedVariations.map((v, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedVariationIdx(idx)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-colors ${
                    selectedVariationIdx === idx
                      ? 'bg-zinc-900 text-[#c5a059] border-zinc-900 shadow-sm'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50'
                  }`}
                >
                  {v.size.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6 flex gap-4">
          <div className="bg-zinc-50 border border-zinc-100 rounded-lg p-2.5 px-4 inline-block">
            <span className="text-[10px] text-zinc-500 block uppercase font-bold tracking-wider mb-0.5">Full Dimensions (L×W)</span>
            <span className="text-sm font-bold text-zinc-800 tracking-wide">
              {currentVariation?.fullDimensions?.length || 0} × {currentVariation?.fullDimensions?.width || 0}
            </span>
          </div>
        </div>

        <div className="mt-auto flex justify-between items-end">
          <div>
            <span className="text-xs text-zinc-400 block uppercase font-bold tracking-wider mb-1">
              {sortedVariations.length > 1 ? `Price (${currentVariation?.size.toUpperCase()})` : 'Price'}
            </span>
            <span className="text-3xl font-extrabold text-zinc-900 leading-none">₹{currentVariation?.cataloguePrice || 0}</span>
          </div>

          <button
            onClick={handleWhatsAppOrder}
            className="bg-zinc-900 text-[#c5a059] border-none px-6 py-3.5 rounded-xl cursor-pointer font-bold text-[15px] flex items-center gap-2 transition-all duration-300 shadow-lg hover:bg-[#c5a059] hover:text-white hover:-translate-y-1"
          >
            <Send size={18} /> Enquire
          </button>
        </div>
      </div>
    </motion.div>
  );
};


export default CatalogueApp;