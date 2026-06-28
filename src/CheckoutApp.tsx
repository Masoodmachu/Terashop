import { useState } from 'react';
import { motion } from 'framer-motion';

type CartItem = { 
  product: { id: string | number, name: string, category: string, price: number, imageUrl: string, description: string }; 
  quantity: number 
};

function CheckoutApp() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('agency-cart');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shipping = cartTotal > 0 ? 15 : 0;
  const grandTotal = cartTotal + shipping;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsProcessing(false);
      setOrderPlaced(true);
      localStorage.removeItem('agency-cart');
      setCart([]);
    }, 1500);
  };

  if (orderPlaced) {
    return (
      <div className="w-full min-h-screen bg-black text-white flex flex-col items-center justify-center p-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-8">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h1 className="font-heading italic text-5xl md:text-7xl mb-4">Order Successful!</h1>
          <p className="font-body text-white/70 mb-12 max-w-md mx-auto text-lg">
            Your beautiful glass ecosystem is being carefully packed and will be shipped to you shortly.
          </p>
          <a href="/" className="inline-block bg-white text-black font-body font-medium px-8 py-4 rounded-full hover:bg-white/90 transition-colors">
            Return Home
          </a>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-black text-white selection:bg-white/20 flex flex-col overflow-x-hidden pt-24 pb-20">
      {/* Navbar Minimal */}
      <nav className="fixed top-4 left-0 right-0 z-50 flex items-center justify-between px-8 lg:px-16">
        <a href="/" className="liquid-glass h-12 w-12 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </a>
        <div className="liquid-glass rounded-full px-4 py-2 flex items-center hidden md:flex">
          <span className="font-heading italic text-xl mt-1">Secure Checkout</span>
        </div>
        <div className="w-12 h-12"></div> {/* Spacer */}
      </nav>

      <div className="max-w-6xl mx-auto w-full px-8 flex flex-col lg:flex-row gap-12">
        {/* Left Col: Forms */}
        <div className="flex-1">
          <h2 className="font-heading italic text-4xl mb-8">Checkout</h2>
          
          {cart.length === 0 ? (
            <div className="liquid-glass-strong rounded-2xl p-8 text-center text-white/70 font-body">
              Your cart is empty. <br/> <a href="/" className="text-white underline mt-2 inline-block">Go back to shopping</a>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} className="flex flex-col gap-8">
              {/* Shipping Form */}
              <div className="liquid-glass-strong rounded-2xl p-8">
                <h3 className="font-body text-xl font-medium mb-6">Shipping Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input required type="text" placeholder="First Name" className="bg-white/5 border border-white/10 rounded-lg p-3 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                  <input required type="text" placeholder="Last Name" className="bg-white/5 border border-white/10 rounded-lg p-3 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                  <input required type="text" placeholder="Address" className="md:col-span-2 bg-white/5 border border-white/10 rounded-lg p-3 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                  <input required type="text" placeholder="City" className="bg-white/5 border border-white/10 rounded-lg p-3 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                  <input required type="text" placeholder="ZIP Code" className="bg-white/5 border border-white/10 rounded-lg p-3 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                </div>
              </div>

              {/* Payment Form */}
              <div className="liquid-glass-strong rounded-2xl p-8">
                <h3 className="font-body text-xl font-medium mb-6">Payment Method</h3>
                <div className="flex flex-col gap-4">
                  <input required type="text" placeholder="Card Number" className="bg-white/5 border border-white/10 rounded-lg p-3 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                  <div className="grid grid-cols-2 gap-4">
                    <input required type="text" placeholder="MM/YY" className="bg-white/5 border border-white/10 rounded-lg p-3 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                    <input required type="text" placeholder="CVC" className="bg-white/5 border border-white/10 rounded-lg p-3 font-body text-white placeholder-white/30 focus:outline-none focus:border-white/40" />
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isProcessing}
                className="w-full bg-white text-black font-body font-medium py-4 rounded-xl hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-wait flex items-center justify-center gap-2 text-lg"
              >
                {isProcessing ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Processing...
                  </>
                ) : 'Place Order'}
              </button>
            </form>
          )}
        </div>

        {/* Right Col: Order Summary */}
        <div className="w-full lg:w-[400px]">
          <div className="liquid-glass-strong rounded-2xl p-8 sticky top-24">
            <h3 className="font-heading italic text-2xl mb-6">Order Summary</h3>
            
            <div className="flex flex-col gap-6 mb-8 max-h-[40vh] overflow-y-auto pr-2">
              {cart.map(item => (
                <div key={item.product.id} className="flex gap-4">
                  <img src={item.product.imageUrl} className="w-16 h-16 rounded-lg object-cover bg-white/5" />
                  <div className="flex-1">
                    <h4 className="font-body text-white/90 leading-tight mb-1">{item.product.name}</h4>
                    <div className="text-white/50 text-sm">Qty: {item.quantity}</div>
                  </div>
                  <div className="font-body font-medium">${item.product.price * item.quantity}</div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-6 flex flex-col gap-3 font-body text-sm">
              <div className="flex justify-between text-white/70">
                <span>Subtotal</span>
                <span>${cartTotal}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Shipping</span>
                <span>${shipping}</span>
              </div>
              <div className="border-t border-white/10 mt-3 pt-4 flex justify-between font-medium text-lg">
                <span>Total</span>
                <span>${grandTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutApp;
