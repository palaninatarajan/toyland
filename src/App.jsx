import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ToysSection from './components/ToysSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import BackToTop from './components/BackToTop';
import AuthModal from './components/AuthModal';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import StaffDashboard from './components/StaffDashboard';
import { authAPI } from './services/api';

const CART_STORAGE_KEY = 'toyland_cart';
const CURRENCY_STORAGE_KEY = 'toyland_currency';
const ORDERS_STORAGE_KEY = 'toyland_orders';

/**
 * App Component
 * Root component managing the shopping cart state (persisted in localStorage)
 * and rendering all sections of the ToyLand one-page website.
 */
function App() {
  // Initialize cart items from localStorage so the cart persists across page reloads
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // Track whether the shopping cart drawer is open
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Track whether the login/register modal is open
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Track whether the Admin Dashboard modal is open
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Track whether the User Dashboard modal is open
  const [isUserDashOpen, setIsUserDashOpen] = useState(false);

  // Track whether the Staff Dashboard modal is open
  const [isStaffDashOpen, setIsStaffDashOpen] = useState(false);

  // Authenticated user state (restored from localStorage)
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('toyland_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Verify token with backend on mount if a token exists
  useEffect(() => {
    const token = localStorage.getItem('toyland_token');
    if (!token) return;

    authAPI
      .getMe()
      .then((data) => {
        if (data.user) {
          setUser(data.user);
          localStorage.setItem('toyland_user', JSON.stringify(data.user));
        }
      })
      .catch(() => {
        localStorage.removeItem('toyland_token');
        localStorage.removeItem('toyland_user');
        setUser(null);
      });
  }, []);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem('toyland_token');
    localStorage.removeItem('toyland_user');
    setUser(null);
    setIsAdminOpen(false);
    setIsStaffDashOpen(false);
    setIsUserDashOpen(false);
    window.history.pushState({}, '', '/');
  };

  // Role-based automatic redirection
  const redirectForRole = (loggedInUser) => {
    if (!loggedInUser) return;
    setIsAdminOpen(false);
    setIsStaffDashOpen(false);
    setIsUserDashOpen(false);
    if (loggedInUser.role === 'admin') {
      window.history.pushState({}, '', '/admin/dashboard');
      setIsAdminOpen(true);
    } else if (loggedInUser.role === 'staff') {
      window.history.pushState({}, '', '/staff/dashboard');
      setIsStaffDashOpen(true);
    } else {
      window.history.pushState({}, '', '/user/dashboard');
      setIsUserDashOpen(true);
    }
  };

  // Guard dashboard URLs so unauthorized roles cannot access them manually
  useEffect(() => {
    const enforceRouteAccess = () => {
      const path = window.location.pathname;
      if (path.startsWith('/admin/dashboard')) {
        if (user?.role === 'admin') {
          setIsAdminOpen(true);
        } else {
          window.history.replaceState({}, '', '/');
          setIsAdminOpen(false);
        }
      } else if (path.startsWith('/staff/dashboard')) {
        if (user?.role === 'staff' || user?.role === 'admin') {
          setIsStaffDashOpen(true);
        } else {
          window.history.replaceState({}, '', '/');
          setIsStaffDashOpen(false);
        }
      } else if (path.startsWith('/user/dashboard')) {
        if (user) {
          setIsUserDashOpen(true);
        } else {
          window.history.replaceState({}, '', '/');
          setIsUserDashOpen(false);
        }
      }
    };

    enforceRouteAccess();
    window.addEventListener('popstate', enforceRouteAccess);
    return () => window.removeEventListener('popstate', enforceRouteAccess);
  }, [user]);

  // Selected currency state (defaults to INR), persisted in localStorage
  const [currency, setCurrency] = useState(() => {
    try {
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY);
      return savedCurrency && ['INR', 'USD', 'EUR'].includes(savedCurrency)
        ? savedCurrency
        : 'INR';
    } catch {
      return 'INR';
    }
  });

  // Save selected currency to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  // Save cart items to localStorage whenever cartItems changes
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  // Scroll reveal effect using IntersectionObserver
  useEffect(() => {
    const revealElements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Add a toy to the cart (or increment its quantity if already in cart)
  const handleAddToCart = (toy) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === toy.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.id === toy.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevItems, { ...toy, quantity: 1 }];
    });
  };

  // Add to cart and immediately open the shopping cart panel
  const handleBuyNow = (toy) => {
    handleAddToCart(toy);
    setIsCartOpen(true);
  };

  // Increase (+1) or decrease (-1) item quantity; remove if quantity reaches 0
  const handleUpdateQuantity = (id, delta) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove an item completely from the cart
  const handleRemoveItem = (id) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  // Track placed orders locally so Checkout Now immediately records the order
  const [placedOrders, setPlacedOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(placedOrders));
    } catch {
      // Ignore storage quota errors
    }
  }, [placedOrders]);

  // Clear all items from the cart and record the order
  const handleCheckoutOrder = () => {
    if (cartItems.length === 0) return;

    const totalINR = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const newOrder = {
      _id: `local-${Date.now()}`,
      orderId: `TL-${Math.floor(10000 + Math.random() * 90000)}`,
      items: cartItems.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        priceINR: item.price,
      })),
      totalINR,
      currency,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    setPlacedOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
  };

  // Total number of items in the cart for the header badge
  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app-wrapper">
      <Header
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        currency={currency}
        onCurrencyChange={setCurrency}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenStaffDashboard={() => setIsStaffDashOpen(true)}
        onOpenUserDashboard={() => setIsUserDashOpen(true)}
      />
      <main>
        <Hero />
        <ToysSection
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          currency={currency}
        />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleCheckoutOrder}
        currency={currency}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          redirectForRole(loggedInUser);
        }}
      />

      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => {
          setIsAdminOpen(false);
          window.history.pushState({}, '', '/');
        }}
        currency={currency}
      />

      <StaffDashboard
        isOpen={isStaffDashOpen}
        onClose={() => {
          setIsStaffDashOpen(false);
          window.history.pushState({}, '', '/');
        }}
        user={user}
        onUserUpdate={(updated) => {
          setUser(updated);
          localStorage.setItem('toyland_user', JSON.stringify(updated));
        }}
        onLogout={handleLogout}
      />

      <UserDashboard
        isOpen={isUserDashOpen}
        onClose={() => {
          setIsUserDashOpen(false);
          window.history.pushState({}, '', '/');
        }}
        user={user}
        currency={currency}
        cartItems={cartItems}
        localOrders={placedOrders}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <BackToTop />
    </div>
  );
}

export default App;
