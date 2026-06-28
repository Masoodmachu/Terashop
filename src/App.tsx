import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FadingVideo } from './components/FadingVideo';
import { BlurText } from './components/BlurText';
import { db, User } from './utils/db';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [contactStatus, setContactStatus] = useState('');

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactDetails) return;
    
    await db.saveMessage({
      id: 'm' + Date.now(),
      name: contactName,
      email: contactEmail,
      details: contactDetails,
      date: new Date().toISOString()
    });

    const phoneNumber = "918075293237";
    const waMessage = `New Inquiry from ${contactName}\nEmail: ${contactEmail}\n\nProject Details:\n${contactDetails}`;
    const encodedMessage = encodeURIComponent(waMessage);
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
    
    setContactStatus('Message sent successfully!');
    setContactName('');
    setContactEmail('');
    setContactDetails('');
    setTimeout(() => setContactStatus(''), 3000);
  };

  useEffect(() => {
    db.init();
    setCurrentUser(db.getLoggedInUser());
  }, []);
  const motionProps = {
    initial: { filter: 'blur(10px)', opacity: 0, y: 20 },
    whileInView: { filter: 'blur(0px)', opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.8, ease: 'easeOut' }
  };

  return (
    <div className="w-full bg-black text-white selection:bg-white/20">
      {/* Section 1: Hero */}
      <section id="hero" className="relative min-h-screen overflow-hidden bg-black flex flex-col">
        <FadingVideo
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260619_191346_9d19d66e-86a4-47f7-8dc6-712c1788c3b2.mp4"
          className="absolute left-1/2 top-0 -translate-x-1/2 object-cover object-top z-0"
          style={{ width: '120%', height: '120%' }}
        />

        <div className="relative z-10 flex flex-col h-full">
          {/* Navbar */}
          <nav className="fixed top-4 left-0 right-0 z-50 flex items-center justify-between px-8 lg:px-16">
            <div className="liquid-glass h-12 px-4 rounded-full flex items-center justify-center">
              <span className="font-heading italic text-xl mt-1 text-white">MINS</span>
            </div>
            
            <div className="hidden md:flex liquid-glass rounded-full px-1.5 py-1.5 items-center gap-1">
              {[
                { name: 'Products', id: 'products' }, 
                { name: 'Terrariums', url: '/terarium.html' },
                { name: 'Paludariums', url: '/paludarium.html' },
                { name: 'About Us', id: 'about' }, 
                { name: 'Contact Us', id: 'contact' }
              ].map((item) => (
                <a key={item.name} href={item.url ? item.url : `#${item.id}`} className="px-3 py-2 text-sm font-medium text-white/90 font-body hover:text-white transition-colors">
                  {item.name}
                </a>
              ))}
              {currentUser?.role === 'admin' && (
                <a href="/admin.html" className="px-3 py-2 text-sm font-medium text-amber-400 font-body hover:text-amber-300 transition-colors">
                  Admin
                </a>
              )}
              {currentUser ? (
                <button onClick={() => { db.logout(); window.location.reload(); }} className="ml-2 bg-white/10 text-white px-4 py-2 rounded-full text-sm font-medium font-body hover:bg-white/20 transition-colors">
                  Logout ({currentUser.username})
                </button>
              ) : (
                <a href="/login.html" className="ml-2 bg-white text-black px-4 py-2 rounded-full text-sm font-medium font-body hover:bg-white/90 transition-colors">
                  Login
                </a>
              )}
            </div>

            <div className="md:hidden liquid-glass h-12 w-12 rounded-full flex items-center justify-center cursor-pointer" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            </div>
            <div className="hidden md:block h-12 w-12"></div>
          </nav>

          {isMobileMenuOpen && (
            <div className="md:hidden fixed top-20 left-4 right-4 z-50 bg-[#0a0a0a]/90 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-2xl p-4 flex flex-col gap-2">
              {[
                { name: 'Products', id: 'products' }, 
                { name: 'Terrariums', url: '/terarium.html' },
                { name: 'Paludariums', url: '/paludarium.html' },
                { name: 'About Us', id: 'about' }, 
                { name: 'Contact Us', id: 'contact' }
              ].map((item) => (
                <a key={item.name} href={item.url ? item.url : `#${item.id}`} onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-3 text-sm font-medium text-white font-body hover:bg-white/10 rounded-lg transition-colors">
                  {item.name}
                </a>
              ))}
              {currentUser?.role === 'admin' && (
                <a href="/admin.html" className="px-4 py-3 text-sm font-medium text-amber-400 font-body hover:bg-white/10 rounded-lg transition-colors">
                  Admin
                </a>
              )}
              {currentUser ? (
                <button onClick={() => { db.logout(); window.location.reload(); }} className="mt-2 w-full bg-white/10 text-white px-4 py-3 rounded-lg text-sm font-medium font-body hover:bg-white/20 transition-colors text-left">
                  Logout ({currentUser.username})
                </button>
              ) : (
                <a href="/login.html" className="mt-2 w-full bg-white text-black px-4 py-3 rounded-lg text-sm font-medium font-body hover:bg-white/90 transition-colors text-center">
                  Login
                </a>
              )}
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1 flex flex-col items-center justify-center pt-24 px-4 text-center">
            {/* Badge */}
            <motion.div 
              {...motionProps} transition={{...motionProps.transition, delay: 0.4}}
              className="liquid-glass rounded-full px-4 py-1.5 flex items-center gap-2"
            >
              <span className="bg-white text-black text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm">New</span>
              <span className="text-sm text-white/90 font-body">Made to Order Terrariums & Paludariums</span>
            </motion.div>

            {/* Headline */}
            <BlurText 
              text="Creating Tiny Worlds Filled with Endless Wonder"
              className="mt-6 max-w-3xl text-6xl md:text-7xl lg:text-[5.5rem] font-heading italic text-white leading-[0.8] tracking-[-4px]"
            />

            {/* Subtext */}
            <motion.p 
              {...motionProps} transition={{...motionProps.transition, delay: 0.8}}
              className="mt-4 text-sm md:text-base text-white max-w-2xl font-body font-light leading-tight text-white/90"
            >
              We create handcrafted terrariums and paludariums inspired by nature's beauty. Living ecosystems, thoughtful design, and craftsmanship you can be proud of.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div 
              {...motionProps} transition={{...motionProps.transition, delay: 1.1}}
              className="mt-6 flex flex-wrap justify-center items-center gap-6"
            >
              <a href="#contact" className="liquid-glass-strong rounded-full px-5 py-2.5 flex items-center gap-2 hover:bg-white/5 transition-colors">
                <span className="font-body font-medium text-sm">Start a Project</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17L17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </a>
              <button className="flex items-center gap-2 group">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4" />
                  </svg>
                </div>
                <span className="font-body font-medium text-sm">Watch Showreel</span>
              </button>
            </motion.div>
          </div>

          {/* Bottom Trust Bar */}
          <motion.div 
            {...motionProps} transition={{...motionProps.transition, delay: 1.4}}
            className="flex flex-col items-center gap-4 pb-8"
          >
            <div className="liquid-glass rounded-full px-4 py-1.5 text-xs text-white/70 font-body">
              Bringing Nature Into Homes and Workspaces
            </div>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
              {['Terra', 'Oasis', 'Flora', 'Verde', 'Aqua'].map((logo) => (
                <div key={logo} className="font-heading italic text-2xl md:text-3xl tracking-tight text-white/80">
                  {logo}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Products */}
      <section id="products" className="relative min-h-screen overflow-hidden bg-black flex flex-col py-24">
        <div className="relative z-10 px-8 md:px-16 lg:px-20 flex flex-col h-full max-w-7xl mx-auto w-full">
          <div className="mb-16">
            <motion.div {...motionProps} className="text-sm font-body text-white/80 mb-6">
              // Products
            </motion.div>
            <motion.h2 
              {...motionProps} transition={{...motionProps.transition, delay: 0.1}}
              className="font-heading italic text-6xl md:text-7xl lg:text-[6rem] leading-[0.9] tracking-[-3px] whitespace-pre-line"
            >
              {"Our Featured\nCreation"}
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Product 1 */}
            <motion.a href="/terarium.html" {...motionProps} transition={{...motionProps.transition, delay: 0.2}} className="liquid-glass-strong rounded-[1.25rem] p-8 flex flex-col gap-8 group cursor-pointer hover:bg-white/[0.03] transition-colors block">
              <div className="w-full h-64 rounded-lg overflow-hidden relative">
                <img src="/terrariums/square_jar.png" alt="Different Terrariums" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <div>
                <h3 className="font-heading italic text-4xl tracking-[-1px] mb-3">Different Terrariums</h3>
                <p className="text-white/70 font-body font-light mb-6">Explore our wide variety of glass ecosystems, from tiny desktop jars to massive custom enclosures.</p>
                <div className="inline-flex items-center gap-2 font-body text-sm font-medium border-b border-white/20 pb-1 group-hover:border-white transition-colors">
                  View Collection <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </div>
              </div>
            </motion.a>

            {/* Product 2 */}
            <motion.a href="/paludarium.html" {...motionProps} transition={{...motionProps.transition, delay: 0.3}} className="liquid-glass-strong rounded-[1.25rem] p-8 flex flex-col gap-8 group cursor-pointer hover:bg-white/[0.03] transition-colors block">
              <div className="w-full h-64 rounded-lg overflow-hidden relative">
                <img src="/paludariums/premium_paludarium.png" alt="Tropical Rainy Paludarium" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <div>
                <h3 className="font-heading italic text-4xl tracking-[-1px] mb-3">Tropical Rainy Paludarium</h3>
                <p className="text-white/70 font-body font-light mb-6">Experience the magic of a functioning waterfall and rain system in a breathtaking aquatic enclosure.</p>
                <div className="inline-flex items-center gap-2 font-body text-sm font-medium border-b border-white/20 pb-1 group-hover:border-white transition-colors">
                  View Paludariums <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </div>
              </div>
            </motion.a>
          </div>
        </div>
      </section>

      {/* Section 3: About Us */}
      <section id="about" className="relative min-h-screen overflow-hidden bg-black flex flex-col py-24">
        <FadingVideo
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_093722_ccfc7ebf-182f-419f-8a62-2dc02db7dd9d.mp4"
          className="absolute inset-0 w-full h-full object-cover opacity-50 z-0"
        />
        <div className="relative z-10 px-8 md:px-16 lg:px-20 flex flex-col h-full max-w-7xl mx-auto w-full">
          <div className="mb-16">
            <motion.div {...motionProps} className="text-sm font-body text-white/80 mb-6">
              // About Us
            </motion.div>
            <motion.h2 
              {...motionProps} transition={{...motionProps.transition, delay: 0.1}}
              className="font-heading italic text-6xl md:text-7xl lg:text-[6rem] leading-[0.9] tracking-[-3px] whitespace-pre-line"
            >
              {"The minds behind\nthe magic"}
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mt-8">
            <motion.div {...motionProps} transition={{...motionProps.transition, delay: 0.2}}>
              <p className="text-xl md:text-2xl font-body font-light leading-relaxed text-white/90">
                We believe nature belongs in every space. Through handcrafted terrariums and paludariums, I create living ecosystems that transform glass into miniature worlds full of life, beauty, and wonder.
              </p>
              <p className="mt-6 text-base text-white/60 font-body leading-relaxed">
                Every terrarium and paludarium is personally handcrafted with attention to detail, creating living ecosystems that inspire calm, wonder, and connection with nature.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Founded', value: '2023' },
                { label: 'Creator', value: 'Independent' },
                { label: 'Ecosystems Built', value: '50+' },
                { label: 'Passion for Nature', value: '∞' },
              ].map((stat, i) => (
                <motion.div 
                  key={stat.label}
                  {...motionProps} 
                  transition={{...motionProps.transition, delay: 0.3 + (i * 0.1)}}
                  className="liquid-glass rounded-xl p-6 flex flex-col justify-between aspect-square"
                >
                  <span className="text-sm font-body text-white/50">{stat.label}</span>
                  <span className="font-heading italic text-4xl md:text-5xl">{stat.value}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Contact Us */}
      <section id="contact" className="relative min-h-screen overflow-hidden bg-black flex flex-col pt-24 pb-12">
        <div className="relative z-10 px-8 md:px-16 lg:px-20 flex flex-col flex-1 max-w-7xl mx-auto w-full">
          <div className="mb-16 text-center">
            <motion.div {...motionProps} className="text-sm font-body text-white/80 mb-6">
              // Contact Us
            </motion.div>
            <motion.h2 
              {...motionProps} transition={{...motionProps.transition, delay: 0.1}}
              className="font-heading italic text-6xl md:text-7xl lg:text-[6rem] leading-[0.9] tracking-[-3px] whitespace-pre-line"
            >
              {"Let's build something\ntogether"}
            </motion.h2>
          </div>

          <motion.div 
            {...motionProps} transition={{...motionProps.transition, delay: 0.2}}
            className="liquid-glass-strong rounded-2xl p-8 md:p-12 max-w-3xl mx-auto w-full"
          >
            <form className="flex flex-col gap-6" onSubmit={handleContactSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-body text-white/70">Name</label>
                  <input required value={contactName} onChange={e => setContactName(e.target.value)} type="text" className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 font-body text-white focus:outline-none focus:border-white/40 transition-colors" placeholder="Jane Doe" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-body text-white/70">Email</label>
                  <input required value={contactEmail} onChange={e => setContactEmail(e.target.value)} type="email" className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 font-body text-white focus:outline-none focus:border-white/40 transition-colors" placeholder="jane@example.com" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-body text-white/70">Project Details</label>
                <textarea required value={contactDetails} onChange={e => setContactDetails(e.target.value)} rows={4} className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 font-body text-white focus:outline-none focus:border-white/40 transition-colors resize-none" placeholder="Tell us about your vision..."></textarea>
              </div>
              <button type="submit" className="bg-white text-black font-body font-medium rounded-lg py-4 mt-2 hover:bg-white/90 transition-colors">
                {contactStatus || 'Send Inquiry'}
              </button>
            </form>
          </motion.div>

          <div className="flex-1"></div>

          <motion.footer 
            {...motionProps} transition={{...motionProps.transition, delay: 0.4}}
            className="mt-24 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 font-body text-sm text-white/50"
          >
            <div>© 2026 mininaturestudio. All rights reserved.</div>
            <div className="flex gap-6">
              <a href="https://www.instagram.com/mininaturestudio/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Instagram</a>
              <a href="https://wa.me/918075293237" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">WhatsApp</a>
              <a href="mailto:katzy535@gmail.com" className="hover:text-white transition-colors">Email</a>
            </div>
          </motion.footer>
        </div>
      </section>
    </div>
  );
}

export default App;
