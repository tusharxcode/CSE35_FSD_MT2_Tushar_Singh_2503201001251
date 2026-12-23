import React from 'react';
import SearchBar from './SearchBar';

function Navbar({ searchQuery, onSearchChange, onClearSearch, cartCount, cartTotal, onOpenCart }) {
  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <a href="#top" className="brand" onClick={(e) => { e.preventDefault(); onClearSearch(); }}>
          <span className="brand-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </span>
          <span className="brand-text">
            Shop<span className="brand-accent">Cart</span>
          </span>
        </a>

        <div className="navbar-search-desktop">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            onClear={onClearSearch}
          />
        </div>

        <button
          type="button"
          className="cart-trigger"
          onClick={onOpenCart}
          aria-label={`Open shopping cart with ${cartCount} items`}
        >
          <span className="cart-trigger-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </span>
          <span className="cart-trigger-label">
            <span className="cart-trigger-title">Cart</span>
            <span className="cart-trigger-total">${cartTotal.toFixed(2)}</span>
          </span>
        </button>
      </div>

      <div className="navbar-search-mobile container">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          onClear={onClearSearch}
        />
      </div>
    </header>
  );
}

export default Navbar;
