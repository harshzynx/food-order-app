import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  const [restaurantName, setRestaurantName] = useState('');

  // Persist cart
  useEffect(() => {
    const saved = localStorage.getItem('foodrush_cart');
    if (saved) {
      try {
        const { items: si, restaurantId: sr, restaurantName: sn } = JSON.parse(saved);
        setItems(si || []);
        setRestaurantId(sr || null);
        setRestaurantName(sn || '');
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('foodrush_cart', JSON.stringify({ items, restaurantId, restaurantName }));
  }, [items, restaurantId, restaurantName]);

  const addItem = (item, restId, restName) => {
    // If cart has items from a different restaurant, clear it first
    if (restaurantId && restaurantId !== restId) {
      setItems([{ ...item, quantity: 1 }]);
      setRestaurantId(restId);
      setRestaurantName(restName);
      return 'switched';
    }

    setRestaurantId(restId);
    setRestaurantName(restName);

    setItems(prev => {
      const existing = prev.find(i => i._id === item._id);
      if (existing) {
        return prev.map(i => i._id === item._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    return 'added';
  };

  const removeItem = (itemId) => {
    setItems(prev => {
      const updated = prev.filter(i => i._id !== itemId);
      if (updated.length === 0) {
        setRestaurantId(null);
        setRestaurantName('');
      }
      return updated;
    });
  };

  const updateQty = (itemId, qty) => {
    if (qty <= 0) { removeItem(itemId); return; }
    setItems(prev => prev.map(i => i._id === itemId ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => {
    setItems([]);
    setRestaurantId(null);
    setRestaurantName('');
  };

  const getItemQty = (itemId) => {
    const found = items.find(i => i._id === itemId);
    return found ? found.quantity : 0;
  };

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, restaurantId, restaurantName,
      addItem, removeItem, updateQty, clearCart, getItemQty,
      subtotal, totalItems
    }}>
      {children}
    </CartContext.Provider>
  );
};