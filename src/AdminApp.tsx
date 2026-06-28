import { useState, useEffect } from 'react';
import { db, User, Product, ContactMessage } from './utils/db';

function AdminApp() {
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'users' | 'messages'>('products');
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  // New product form state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    type: 'terrarium',
    name: '',
    category: '',
    price: 0,
    imageUrl: '',
    description: ''
  });

  useEffect(() => {
    db.init();
    const currentUser = db.getLoggedInUser();
    if (!currentUser || currentUser.role !== 'admin') {
      window.location.href = '/login.html';
      return;
    }
    
    const loadData = async () => {
      setUsers(await db.getUsers());
      setProducts(await db.getProducts());
      setMessages(await db.getMessages());
      setIsAuthChecking(false);
    };
    loadData();
  }, []);

  const handleLogout = async () => {
    await db.logout();
    window.location.href = '/login.html';
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    try {
      let finalImageUrl = newProduct.imageUrl || '/terrariums/emerald.png';

      const product: Product = {
        id: editingProductId || (newProduct.type === 'terrarium' ? 't' + Date.now() : 'p' + Date.now()),
        type: newProduct.type as any,
        name: newProduct.name || 'Unnamed',
        category: newProduct.category || 'General',
        price: Number(newProduct.price) || 0,
        imageUrl: finalImageUrl,
        description: newProduct.description || ''
      };
      
      await db.saveProduct(product);
      
      if (editingProductId) {
        setProducts(products.map(p => p.id === editingProductId ? product : p));
      } else {
        setProducts([...products, product]);
      }
      
      // Reset form
      setEditingProductId(null);
      setNewProduct({
        type: 'terrarium', name: '', category: '', price: 0, imageUrl: '', description: ''
      });
    } catch (err) {
      console.error(err);
      alert('Error saving product');
    }
    setIsUploading(false);
  };

  const handleEditClick = (product: Product) => {
    setEditingProductId(product.id);
    setNewProduct({
      type: product.type,
      name: product.name,
      category: product.category,
      price: product.price,
      imageUrl: product.imageUrl,
      description: product.description
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setNewProduct({
      type: 'terrarium', name: '', category: '', price: 0, imageUrl: '', description: ''
    });
  };

  const handleDeleteMessage = async (id: string) => {
    await db.deleteMessage(id);
    setMessages(messages.filter(m => m.id !== id));
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm('Are you sure you want to remove this user?')) {
      await db.deleteUser(id);
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const handleDeleteProduct = async (id: string) => {
    await db.deleteProduct(id);
    setProducts(products.filter(p => p.id !== id));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  if (isAuthChecking) return <div className="min-h-screen bg-black" />;

  return (
    <div className="w-full min-h-screen bg-black text-white selection:bg-white/20 flex flex-col font-body p-8">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-8">
        
        {/* Header */}
        <div className="flex justify-between items-center liquid-glass-strong p-6 rounded-2xl">
          <div className="flex items-center gap-4">
            <h1 className="font-heading italic text-3xl">Admin Dashboard</h1>
            <div className="flex bg-white/5 rounded-lg p-1">
              <button 
                onClick={() => setActiveTab('products')}
                className={`px-4 py-2 rounded-md transition-colors ${activeTab === 'products' ? 'bg-white text-black font-medium' : 'hover:bg-white/10'}`}
              >
                Products
              </button>
              <button 
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-md transition-colors ${activeTab === 'users' ? 'bg-white text-black font-medium' : 'hover:bg-white/10'}`}
              >
                Users
              </button>
              <button 
                onClick={() => setActiveTab('messages')}
                className={`px-4 py-2 rounded-md transition-colors ${activeTab === 'messages' ? 'bg-white text-black font-medium' : 'hover:bg-white/10'}`}
              >
                Messages
              </button>
            </div>
          </div>
          <div className="flex gap-4">
            <a href="/" className="px-4 py-2 text-white/50 hover:text-white transition-colors">View Site</a>
            <button onClick={handleLogout} className="px-4 py-2 border border-white/20 rounded-lg hover:bg-white/5 transition-colors">Logout</button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'products' ? (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 liquid-glass-strong p-6 rounded-2xl">
              <h2 className="text-xl font-medium mb-6 border-b border-white/10 pb-4">Manage Products</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-white/50 border-b border-white/10">
                      <th className="pb-3 font-medium">Image</th>
                      <th className="pb-3 font-medium">Name</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium">Price</th>
                      <th className="pb-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className="border-b border-white/5 group">
                        <td className="py-3"><img src={p.imageUrl} className="w-10 h-10 rounded object-cover" /></td>
                        <td className="py-3">{p.name}</td>
                        <td className="py-3 capitalize text-white/70">{p.type}</td>
                        <td className="py-3">₹{p.price}</td>
                        <td className="py-3 text-right">
                          <button onClick={() => handleEditClick(p)} className="text-blue-400 hover:text-blue-300 transition-colors mr-4">Edit</button>
                          <button onClick={() => handleDeleteProduct(p.id)} className="text-red-400 hover:text-red-300 transition-colors">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="w-full lg:w-96 liquid-glass-strong p-6 rounded-2xl h-fit sticky top-8">
              <h2 className="text-xl font-medium mb-6 border-b border-white/10 pb-4">{editingProductId ? 'Edit Product' : 'Add Product'}</h2>
              <form onSubmit={handleAddProduct} className="flex flex-col gap-4">
                <select 
                  value={newProduct.type} 
                  onChange={e => setNewProduct({...newProduct, type: e.target.value as any})}
                  className="bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none"
                >
                  <option value="terrarium" className="text-black">Terrarium</option>
                  <option value="paludarium" className="text-black">Paludarium</option>
                </select>
                <input required type="text" placeholder="Product Name" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder-white/30 focus:outline-none" />
                <input required type="text" placeholder="Category (e.g. Closed)" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} className="bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder-white/30 focus:outline-none" />
                <input required type="number" placeholder="Price" value={newProduct.price || ''} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} className="bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder-white/30 focus:outline-none" />
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-body text-white/70 ml-1">Product Image</label>
                  <input required={!newProduct.imageUrl} type="file" accept="image/*" onChange={handleImageUpload} className="bg-white/5 border border-white/10 rounded-lg p-2 text-white font-body focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white file:text-black hover:file:bg-white/90 transition-colors" />
                </div>
                <textarea required placeholder="Description" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder-white/30 focus:outline-none h-24" />
                <div className="flex gap-2 mt-2">
                  <button disabled={isUploading} type="submit" className="flex-1 bg-white text-black font-medium py-3 rounded-lg hover:bg-white/90 transition-colors disabled:opacity-50">
                    {isUploading ? 'Saving...' : (editingProductId ? 'Update' : 'Add')}
                  </button>
                  {editingProductId && (
                    <button type="button" onClick={handleCancelEdit} className="flex-1 bg-white/10 text-white font-medium py-3 rounded-lg hover:bg-white/20 transition-colors">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        ) : activeTab === 'users' ? (
          <div className="liquid-glass-strong p-6 rounded-2xl">
            <h2 className="text-xl font-medium mb-6 border-b border-white/10 pb-4">Registered Users</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-white/50 border-b border-white/10">
                    <th className="pb-3 font-medium">ID</th>
                    <th className="pb-3 font-medium">Username</th>
                    <th className="pb-3 font-medium">Email</th>
                    <th className="pb-3 font-medium">Provider</th>
                    <th className="pb-3 font-medium">Role</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-white/5">
                      <td className="py-3 text-white/50">{u.id}</td>
                      <td className="py-3">{u.username}</td>
                      <td className="py-3 text-white/70">{u.email || 'N/A'}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${u.provider === 'google' ? 'bg-blue-500/20 text-blue-300' : 'bg-white/10'}`}>
                          {u.provider || 'local'}
                        </span>
                      </td>
                      <td className="py-3"><span className={`px-2 py-1 text-xs rounded-full ${u.role === 'admin' ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5'}`}>{u.role}</span></td>
                      <td className="py-3 text-right">
                        {u.role !== 'admin' && (
                          <button onClick={() => handleDeleteUser(u.id)} className="text-red-400 text-sm hover:text-red-300 transition-colors">Remove</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'messages' ? (
          <div className="liquid-glass-strong p-6 rounded-2xl">
            <h2 className="text-xl font-medium mb-6 border-b border-white/10 pb-4">Contact Messages</h2>
            <div className="flex flex-col gap-4">
              {messages.length === 0 ? (
                <div className="text-white/50 text-sm">No messages yet.</div>
              ) : (
                messages.slice().reverse().map(m => (
                  <div key={m.id} className="bg-white/5 border border-white/10 rounded-xl p-6 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-heading italic text-2xl">{m.name}</h3>
                        <a href={`mailto:${m.email}`} className="text-amber-400 text-sm hover:underline">{m.email}</a>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="text-white/30 text-sm">{new Date(m.date).toLocaleString()}</span>
                        <button onClick={() => handleDeleteMessage(m.id)} className="text-red-400 text-sm hover:text-red-300 transition-colors">Delete</button>
                      </div>
                    </div>
                    <p className="text-white/80 font-light mt-2 leading-relaxed">{m.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}

      </div>
    </div>
  );
}

export default AdminApp;
