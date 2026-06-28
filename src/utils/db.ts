import { rtdb, storage, auth } from './firebase';
import { ref as dbRef, get, set, remove, child } from 'firebase/database';
import { ref as storageRef, uploadString, getDownloadURL } from 'firebase/storage';
import { signOut } from 'firebase/auth';

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  email?: string;
  password?: string;
  role: Role;
  provider?: 'local' | 'google';
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  details: string;
  date: string;
}

export interface Product {
  id: string;
  type: 'terrarium' | 'paludarium';
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description: string;
}

export const db = {
  async init() {
    const users = await this.getUsers();
    if (users.length === 0) {
      await this.saveUsers([
        { id: 'u1', username: 'admin', email: 'admin@agency.com', password: 'password', role: 'admin', provider: 'local' }
      ]);
    }

    const products = await this.getProducts();
    if (products.length === 0) {
      const defaultProducts: Product[] = [
        { id: 't1', type: 'terrarium', name: 'Emerald Forest', category: 'Closed', price: 120, imageUrl: '/terrariums/emerald.png', description: 'A lush closed ecosystem filled with vibrant mosses and miniature ferns.' },
        { id: 't2', type: 'terrarium', name: 'Desert Oasis', category: 'Open', price: 95, imageUrl: '/terrariums/desert.png', description: 'A beautiful open terrarium featuring succulents and arid plants.' },
        { id: 't3', type: 'terrarium', name: 'Rainforest Canopy', category: 'Closed', price: 145, imageUrl: '/terrariums/rainforest.png', description: 'A tall tropical setup with climbing vines and high humidity plants.' },
        { id: 'p1', type: 'paludarium', name: 'Cascading Waterfall', category: 'Waterfall', price: 290, imageUrl: '/paludariums/waterfall.png', description: 'A breathtaking paludarium with a functioning waterfall and aquatic section.' },
        { id: 'p2', type: 'paludarium', name: 'Ancient Swamp', category: 'Swamp', price: 240, imageUrl: '/paludariums/swamp.png', description: 'A low-lying paludarium simulating a murky, mysterious swamp ecosystem.' }
      ];
      for (const p of defaultProducts) {
        await this.saveProduct(p);
      }
    }
  },

  async getUsers(): Promise<User[]> {
    const snapshot = await get(child(dbRef(rtdb), 'users'));
    if (snapshot.exists()) {
      return Object.values(snapshot.val() as Record<string, User>);
    }
    return [];
  },

  async saveUsers(users: User[]): Promise<void> {
    for (const user of users) {
      await set(dbRef(rtdb, 'users/' + user.id), user);
    }
  },

  async deleteUser(id: string): Promise<void> {
    await remove(dbRef(rtdb, 'users/' + id));
  },

  async getMessages(): Promise<ContactMessage[]> {
    const snapshot = await get(child(dbRef(rtdb), 'messages'));
    if (snapshot.exists()) {
      const msgs = Object.values(snapshot.val() as Record<string, ContactMessage>);
      msgs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      return msgs;
    }
    return [];
  },

  async saveMessage(msg: ContactMessage): Promise<void> {
    await set(dbRef(rtdb, 'messages/' + msg.id), msg);
  },

  async deleteMessage(id: string): Promise<void> {
    await remove(dbRef(rtdb, 'messages/' + id));
  },

  async getProducts(): Promise<Product[]> {
    const snapshot = await get(child(dbRef(rtdb), 'products'));
    if (snapshot.exists()) {
      return Object.values(snapshot.val() as Record<string, Product>);
    }
    return [];
  },

  async saveProduct(product: Product): Promise<void> {
    await set(dbRef(rtdb, 'products/' + product.id), product);
  },

  async deleteProduct(id: string): Promise<void> {
    await remove(dbRef(rtdb, 'products/' + id));
  },

  getLoggedInUser(): User | null {
    const userStr = localStorage.getItem('agency-auth');
    if (!userStr) return null;
    return JSON.parse(userStr);
  },

  login(user: User) {
    localStorage.setItem('agency-auth', JSON.stringify(user));
  },

  async logout() {
    localStorage.removeItem('agency-auth');
    await signOut(auth);
  },

  async uploadImage(base64Str: string, path: string): Promise<string> {
    const sRef = storageRef(storage, path);
    await uploadString(sRef, base64Str, 'data_url');
    return await getDownloadURL(sRef);
  }
};
