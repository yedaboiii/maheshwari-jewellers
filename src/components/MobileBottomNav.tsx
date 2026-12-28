import { Compass, Home, ShoppingBag, Sparkles, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { cartCount, setCartOpen } = useStore();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button className={`mbn-item ${pathname === '/' ? 'active' : ''}`} onClick={() => navigate('/')}>
        <Home size={19} strokeWidth={1.6} />
        <span>Home</span>
      </button>
      <button
        className={`mbn-item ${pathname.startsWith('/collections') ? 'active' : ''}`}
        onClick={() => navigate('/collections')}
      >
        <Sparkles size={19} strokeWidth={1.6} />
        <span>Shop</span>
      </button>
      <button
        className={`mbn-item ${pathname.startsWith('/lookbook') ? 'active' : ''}`}
        onClick={() => navigate('/lookbook')}
      >
        <Compass size={19} strokeWidth={1.6} />
        <span>Lookbook</span>
      </button>
      <button className="mbn-item" onClick={() => setCartOpen(true)}>
        <ShoppingBag size={19} strokeWidth={1.6} />
        <span>Bag</span>
        {cartCount > 0 && (
          <span
            className="badge-count"
            style={{ top: 4, right: 'calc(50% - 18px)', minWidth: 15, height: 15, fontSize: 9 }}
          >
            {cartCount}
          </span>
        )}
      </button>
      <button
        className={`mbn-item ${pathname.startsWith('/account') || pathname.startsWith('/admin') ? 'active' : ''}`}
        onClick={() => navigate('/account')}
      >
        <User size={19} strokeWidth={1.6} />
        <span>Account</span>
      </button>
    </nav>
  );
}
