# Session-Based Cart Backend

This is a backend implementation for an e-commerce cart that uses session-based tracking to manage user carts without requiring authentication.

## Features

- **Anonymous Sessions**: Tracks cart data via session IDs using `express-session`.
- **Dynamic Calculation**: Automatically recalculates total price on each addition or removal.
- **RESTful Endpoints**: Provides simple JSON endpoints for cart operations.

---

## Session Handling Logic

- **Initialization**: Upon the first request, `express-session` assigns a unique session ID (`SID`) stored in a client-side cookie.
- **Middleware Initialization**: A custom middleware checks for existing `req.session.cart`. If missing (new user), it initializes an empty cart object.
- **Data Persistence**: During the session lifetime, any changes to `req.session.cart` are automatically serialized and persist across subsequent requests from the same user.
- **Automatic Recalculation**: A helper function `recalculateCart` iterates through the current items and updates the `totalPrice` field dynamically.

---

## API Endpoints

### 1. **GET `/products`**
Lists all products available in the mock catalog.

**Response Example:**
```json
{
  "products": [
    { "id": 1, "name": "Premium Coffee Beans", "price": 25.99 },
    ...
  ]
}
```

### 2. **GET `/cart`**
Retrieves the current user's session ID and their current cart contents.

**Response Example:**
```json
{
  "sessionId": "abc123session",
  "cart": {
    "items": [],
    "totalPrice": 0
  }
}
```

### 3. **POST `/cart/add`**
Adds a product to the cart by its ID. It increments the quantity if the product is already present.

**Request Body:**
```json
{
  "productId": 1,
  "quantity": 2
}
```

### 4. **POST `/cart/remove`**
Decrements the quantity of a product in the cart. If the quantity reaches zero, the product is removed.

**Request Body:**
```json
{
  "productId": 1
}
```

### 5. **DELETE `/cart/clear`**
Empties the current session's cart entirely.

---

## Getting Started

### Prerequisites

- Node.js (v14+)
- npm

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the server:
   ```bash
   node server.js
   ```

3. The server will be available at `http://localhost:3000`.

---

## Mock Data

The system uses a mock array of 4 coffee-related products:
- Premium Coffee Beans ($25.99)
- Ceramic Coffee Mug ($12.50)
- French Press ($45.00)
- Electric Milk Frother ($19.95)
