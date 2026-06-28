import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BlurText } from './components/BlurText';
import { db, Product, User } from './utils/db';

const categories = ['All', 'Waterfall', 'Swamp'];

type CartItem = { product: Product; quantity: number };

function PaludariumApp() {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    db.init();
    setCurrentUser(db.getLoggedInUser());
    
    const loadProducts = async () => {
      const allProducts = await db.getProducts();
      setProducts(allProducts.filter(p => p.type === 'paludarium'));
    };
    loadProducts();
  }, []);

  const [filter, setFilter] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const getCartKey = () => {
    const user = db.getLoggedInUser();
    return user ? `agency-cart_${user.id}` : 'agency-cart_guest';
  };

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem(getCartKey());
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    const cartKey = getCartKey();
    localStorage.setItem(cartKey, JSON.stringify(cart));

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === cartKey && e.newValue) {
        try { setCart(JSON.parse(e.newValue)); } catch(err) {}
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [cart]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addedStatus, setAddedStatus] = useState<string | null>(null);

  const filteredProducts = products.filter(p => filter === 'All' || p.category === filter);

  const motionProps = {
    initial: { filter: 'blur(10px)', opacity: 0, y: 20 },
    animate: { filter: 'blur(0px)', opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: 'easeOut' }
  };

  const handleAddToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
    setAddedStatus(product.id);
    setTimeout(() => setAddedStatus(null), 2000);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleWhatsAppCheckout = () => {
    if (!currentUser) {
      window.location.href = '/login.html?redirect=paludarium.html';
      return;
    }

    const phoneNumber = "918075293237";
    let message = "Hello! I would like to order the following items:\n\n";
    
    cart.forEach(item => {
      message += `- ${item.quantity}x ${item.product.name} (₹${item.product.price * item.quantity})\n`;
    });
    
    message += `\nTotal: ₹${cartTotal}`;
    
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="w-full min-h-screen bg-black text-white selection:bg-white/20 flex flex-col overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-4 left-0 right-0 z-50 flex items-center justify-between px-8 lg:px-16">
        <a href="/" className="liquid-glass h-12 w-12 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </a>
        <div className="liquid-glass rounded-full px-4 py-2 flex items-center hidden md:flex gap-1">
          {[
            { name: 'Products', url: '/#products' }, 
            { name: 'Terrariums', url: '/terarium.html' },
            { name: 'Paludariums', url: '/paludarium.html' },
            { name: 'About Us', url: '/#about' }, 
            { name: 'Contact Us', url: '/#contact' }
          ].map((item) => (
            <a key={item.name} href={item.url} className="px-3 py-1 text-sm font-medium text-white/90 font-body hover:text-white transition-colors">
              {item.name}
            </a>
          ))}
          {currentUser?.role === 'admin' && (
            <a href="/admin.html" className="px-3 py-1 text-sm font-medium text-amber-400 font-body hover:text-amber-300 transition-colors">
              Admin
            </a>
          )}
        </div>
        
        <div className="flex gap-2">
          <div className="md:hidden liquid-glass h-12 w-12 rounded-full flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          </div>
          {currentUser ? (
            <button onClick={() => { db.logout(); window.location.reload(); }} className="liquid-glass h-12 px-4 rounded-full flex items-center justify-center font-body text-sm font-medium hover:bg-white/10 transition-colors">
              Logout ({currentUser.username})
            </button>
          ) : (
            <a href="/login.html" className="liquid-glass h-12 px-4 rounded-full flex items-center justify-center font-body text-sm font-medium hover:bg-white/10 transition-colors">
              Login
            </a>
          )}
          
          <button 
            onClick={() => setIsCartOpen(true)}
            className="liquid-glass h-12 px-4 rounded-full flex items-center justify-center gap-2 hover:bg-white/10 transition-colors relative"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <span className="font-body text-sm font-medium hidden sm:block">Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-white text-black text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="md:hidden fixed top-20 left-4 right-4 z-50 bg-[#0a0a0a]/90 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-2xl p-4 flex flex-col gap-2">
          {[
            { name: 'Products', url: '/#products' }, 
            { name: 'Terrariums', url: '/terarium.html' },
            { name: 'Paludariums', url: '/paludarium.html' },
            { name: 'About Us', url: '/#about' }, 
            { name: 'Contact Us', url: '/#contact' }
          ].map((item) => (
            <a key={item.name} href={item.url} onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-3 text-sm font-medium text-white font-body hover:bg-white/10 rounded-lg transition-colors">
              {item.name}
            </a>
          ))}
          {currentUser?.role === 'admin' && (
            <a href="/admin.html" className="px-4 py-3 text-sm font-medium text-amber-400 font-body hover:bg-white/10 rounded-lg transition-colors">
              Admin
            </a>
          )}
        </div>
      )}

      {/* Hero Section */}
      <section className="pt-40 pb-12 px-8 md:px-16 lg:px-20 text-center flex flex-col items-center">
        <motion.div {...motionProps} className="text-sm font-body text-white/80 mb-4">
          // Shop
        </motion.div>
        <BlurText 
          text="Where Land Meets Water"
          className="max-w-3xl text-6xl md:text-7xl lg:text-[5.5rem] font-heading italic text-white leading-[0.8] tracking-[-4px] mb-8"
        />
        
        {/* Filter Bar */}
        <motion.div 
          {...motionProps} transition={{...motionProps.transition, delay: 0.4}}
          className="flex flex-wrap justify-center gap-3 mt-4"
        >
          {categories.map((cat) => (
            <button 
              key={cat}
              onClick={() => setFilter(cat)}
              className={`rounded-full px-5 py-2 font-body text-sm transition-all duration-300 ${
                filter === cat 
                  ? 'bg-white text-black' 
                  : 'liquid-glass hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </motion.div>
      </section>

      {/* Product Grid */}
      <section className="flex-1 px-8 md:px-16 lg:px-20 pb-24 max-w-7xl mx-auto w-full">
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                className="liquid-glass-strong rounded-[1.25rem] p-6 flex flex-col group cursor-pointer hover:bg-white/[0.03] transition-colors"
              >
                <div className="w-full aspect-[4/3] bg-white/5 rounded-lg mb-6 flex items-center justify-center overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"></div>
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                </div>
                
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-heading italic text-3xl tracking-[-1px]">{product.name}</h3>
                  <span className="font-body text-lg text-white/90">₹{product.price}</span>
                </div>
                
                <div className="flex justify-between items-center mt-auto pt-4">
                  <span className="text-xs font-body uppercase tracking-wider text-white/50">{product.category}</span>
                  <button 
                    onClick={() => setSelectedProduct(product)}
                    className="text-sm font-body font-medium border-b border-white/20 pb-0.5 group-hover:border-white transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Product Details Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProduct(null)}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="liquid-glass-strong w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl shadow-black/50"
            >
              <div className="w-full md:w-1/2 aspect-square md:aspect-auto relative bg-white/5">
                <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="absolute inset-0 w-full h-full object-cover" />
              </div>
              <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center relative">
                <button onClick={() => setSelectedProduct(null)} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
                <div className="text-xs font-body uppercase tracking-wider text-white/50 mb-2">{selectedProduct.category} Paludarium</div>
                <h2 className="font-heading italic text-4xl md:text-5xl tracking-[-1px] mb-4">{selectedProduct.name}</h2>
                <div className="text-2xl font-body text-white/90 mb-6">₹{selectedProduct.price}</div>
                <p className="text-white/70 font-body leading-relaxed mb-8">
                  {selectedProduct.description}
                </p>
                <div className="mt-auto flex flex-col gap-3">
                  <button 
                    onClick={() => handleAddToCart(selectedProduct)}
                    className="w-full bg-white text-black font-body font-medium py-4 rounded-lg hover:bg-white/90 transition-colors flex items-center justify-center gap-2"
                  >
                    {addedStatus === selectedProduct.id ? (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        Added to Cart
                      </>
                    ) : (
                      'Add to Cart - ₹' + selectedProduct.price
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Slide-out Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex justify-end"
          >
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full bg-[#0a0a0a] border-l border-white/10 shadow-2xl flex flex-col p-6 md:p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="font-heading italic text-3xl tracking-[-1px]">Your Cart</h2>
                <button onClick={() => setIsCartOpen(false)} className="text-white/50 hover:text-white transition-colors">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-6">
                {cart.length === 0 ? (
                  <div className="text-white/50 font-body text-center mt-12">Your cart is empty.</div>
                ) : (
                  cart.map(item => (
                    <div key={item.product.id} className="flex gap-4 items-center">
                      <img src={item.product.imageUrl} alt={item.product.name} className="w-20 h-20 rounded-lg object-cover bg-white/5" />
                      <div className="flex-1">
                        <h4 className="font-heading italic text-xl tracking-tight leading-none mb-1">{item.product.name}</h4>
                        <div className="text-sm font-body text-white/50 mb-2">Qty: {item.quantity}</div>
                        <div className="font-body text-white/90">₹{item.product.price * item.quantity}</div>
                      </div>
                      <button onClick={() => removeFromCart(item.product.id)} className="text-white/30 hover:text-white transition-colors p-2">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-col gap-4">
                <div className="flex justify-between items-center font-body">
                  <span className="text-white/70">Subtotal</span>
                  <span className="text-2xl">₹{cartTotal}</span>
                </div>
                {!currentUser && cart.length > 0 && (
                  <div className="text-amber-400 text-sm font-body text-center mb-[-8px]">
                    You must log in to proceed to checkout.
                  </div>
                )}
                <button 
                  disabled={cart.length === 0}
                  onClick={handleWhatsAppCheckout}
                  className="w-full bg-white text-black font-body font-medium py-4 rounded-lg hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Proceed to Checkout
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default PaludariumApp;
