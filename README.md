# Responsive Shopping Cart App (React + Express)

A full-stack responsive shopping cart application where:

- The **Express backend** (`backend/`) acts as the sole API layer, fetching product data from `https://dummyjson.com/products` and managing the shopping cart in memory.
- The **React + Vite frontend** (`frontend/`) communicates **only** with the Express backend (`http://localhost:5000`) — never directly with DummyJSON.

---

## Project Structure

```text
shopping-cart-app/
├── backend/
│   ├── data/
│   │   └── cartStore.js         # In-memory cart state + summary calculator
│   ├── routes/
│   │   ├── products.js          # GET /products, /products/search, /products/:id
│   │   └── cart.js              # POST/GET/PUT/DELETE /cart & GET /cart/summary
│   ├── services/
│   │   └── productService.js    # DummyJSON fetcher with 5-minute cache
│   ├── package.json
│   └── server.js                # Express app entry point (port 5000)
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js           # Fetch wrapper pointing ONLY to Express API
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Sticky top bar with brand, search, cart button
│   │   │   ├── SearchBar.jsx    # Search input with clear button
│   │   │   ├── ProductCard.jsx  # Card with price, discount, rating, stepper
│   │   │   ├── ProductGrid.jsx  # Responsive grid + skeletons + empty/error states
│   │   │   ├── ProductModal.jsx # Quick view modal calling GET /products/:id
│   │   │   ├── CartItem.jsx     # Individual cart item with +/- and remove
│   │   │   ├── CartSummary.jsx  # Subtotal, savings, tax, shipping progress, total
│   │   │   ├── CartDrawer.jsx   # Slide-over cart drawer with clear confirmation
│   │   │   └── Toast.jsx        # Status notification toast
│   │   ├── App.jsx              # Root state and API coordination
│   │   ├── index.css            # Responsive design system styles
│   │   └── main.jsx             # React entry point
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Backend API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/products` | Get all products (supports optional `?limit=&skip=`) |
| `GET` | `/products/search?q=phone` | Search products via query string |
| `GET` | `/products/:id` | Get single product details by ID |
| `POST` | `/cart` | Add item (`{ "productId": 1, "quantity": 1 }`) |
| `GET` | `/cart` | Show all items in cart |
| `PUT` | `/cart/:id` | Update item quantity (`{ "quantity": 3 }`; `0` removes item) |
| `DELETE` | `/cart/:id` | Delete a single item from cart |
| `DELETE` | `/cart/` | Clear (delete) the entire cart |
| `GET` | `/cart/summary` | Get subtotal, discount, shipping, tax, and total |

> **Important Express routing note:** `GET /products/search` is registered **before** `GET /products/:id` so Express does not treat `"search"` as a dynamic `:id` parameter.

---

## How to Run Locally

### 1. Start the Express backend

```bash
cd backend
npm install
npm run dev
```

The API will run at `http://localhost:5000`.

### 2. Start the React frontend (in a new terminal)

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (default: `http://localhost:5173`).

> Optional: copy `.env.example` to `.env` if your backend runs on a different port or host:
>
> ```env
> VITE_API_URL=http://localhost:5000
> ```

---

## Quick API Test Commands

```bash
# List products
curl http://localhost:5000/products

# Search products
curl "http://localhost:5000/products/search?q=phone"

# Get single product
curl http://localhost:5000/products/1

# Add item to cart
curl -X POST http://localhost:5000/cart \
  -H "Content-Type: application/json" \
  -d '{"productId": 1, "quantity": 2}'

# View cart
curl http://localhost:5000/cart

# Update quantity
curl -X PUT http://localhost:5000/cart/1 \
  -H "Content-Type: application/json" \
  -d '{"quantity": 3}'

# View cart summary
curl http://localhost:5000/cart/summary

# Delete single item
curl -X DELETE http://localhost:5000/cart/1

# Clear entire cart
curl -X DELETE http://localhost:5000/cart/
```

---

## Notes

- Because the cart uses an in-memory store (`backend/data/cartStore.js`), restarting the Express server resets the cart. For persistence across restarts, swap `cartStore.js` with MongoDB, PostgreSQL, or Redis.
- Product thumbnails and images are loaded via standard `<img>` tags from DummyJSON CDN URLs returned by the backend. All JSON/API calls from React go strictly to `http://localhost:5000`.
