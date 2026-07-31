import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import api from '../api/client';

const StoreContext = createContext(null);
const readStorage = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage('crustcraft-cart', []).map((item) => ({ ...item, cartKey: item.cartKey || `${item.id}-${item.size || 'Medium'}` })));
  const [favorites, setFavorites] = useState(() => readStorage('crustcraft-favorites', []));
  const [user, setUser] = useState(() => readStorage('crustcraft-user', null));
  const [activeOrder, setActiveOrder] = useState(null);

  useEffect(() => localStorage.setItem('crustcraft-cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('crustcraft-favorites', JSON.stringify(favorites)), [favorites]);
  useEffect(() => {
    if (!user?.id) return undefined;
    const socket = io('/', { path: '/socket.io', transports: ['websocket', 'polling'] });
    socket.emit('user:join', user.id);
    socket.on('order:updated', setActiveOrder);
    return () => socket.disconnect();
  }, [user?.id]);

  const addToCart = (pizza, options = {}) => {
    const size = options.size || 'Medium';
    const cartKey = `${pizza.id}-${size}`;
    setCart((items) => {
      const found = items.find((item) => item.cartKey === cartKey);
      return found ? items.map((item) => item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...pizza, cartKey, size, quantity: 1 }];
    });
    toast.success(`${pizza.name} added to your craft box`);
  };
  const updateQuantity = (cartKey, quantity) => setCart((items) => quantity < 1 ? items.filter((item) => item.cartKey !== cartKey) : items.map((item) => item.cartKey === cartKey ? { ...item, quantity } : item));
  const toggleFavorite = (id) => setFavorites((items) => items.includes(id) ? items.filter((value) => value !== id) : [...items, id]);
  const authenticate = async (credentials, mode = 'login') => {
    const { data } = await api.post(`/auth/${mode}`, credentials);
    localStorage.setItem('crustcraft-token', data.token);
    localStorage.setItem('crustcraft-user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };
  const logout = () => {
    setUser(null);
    localStorage.removeItem('crustcraft-token');
    localStorage.removeItem('crustcraft-user');
  };
  const createOrder = async (payload) => {
    const { data } = await api.post('/orders', payload);
    setActiveOrder(data);
    return data;
  };
  const clearCart = () => setCart([]);
  const value = useMemo(() => ({ cart, favorites, user, activeOrder, addToCart, updateQuantity, toggleFavorite, authenticate, logout, createOrder, clearCart }), [cart, favorites, user, activeOrder]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
