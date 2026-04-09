const express = require('express');
const session = require('express-session');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for JSON and Sessions
app.use(express.json());
app.use(session({
    secret: 'cart-secret-key-12345', // In production, store this in env
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Mock Database of Products
const products = [
    { id: 1, name: "Premium Coffee Beans", price: 25.99 },
    { id: 2, name: "Ceramic Coffee Mug", price: 12.50 },
    { id: 3, name: "French Press", price: 45.00 },
    { id: 4, name: "Electric Milk Frother", price: 19.95 }
];

// Initialize Cart in Session if not exists
app.use((req, res, next) => {
    if (!req.session.cart) {
        req.session.cart = {
            items: [],
            totalPrice: 0
        };
    }
    next();
});

/**
 * HELPER: Calculate total price dynamically based on items currently in cart
 */
const recalculateCart = (cart) => {
    cart.totalPrice = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
};

// --- ENDPOINTS ---

/**
 * GET /products
 * List all available products in the catalog.
 */
app.get('/products', (req, res) => {
    res.status(200).json({ products });
});

/**
 * GET /cart
 * View current session's cart.
 */
app.get('/cart', (req, res) => {
    res.status(200).json({
        sessionId: req.sessionID,
        cart: req.session.cart
    });
});

/**
 * POST /cart/add
 * Body: { productId: number, quantity: number }
 */
app.post('/cart/add', (req, res) => {
    const { productId, quantity = 1 } = req.body;
    const product = products.find(p => p.id === productId);

    if (!product) {
        return res.status(404).json({ error: "Product not found." });
    }

    const { cart } = req.session;
    const existingItem = cart.items.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += parseInt(quantity);
    } else {
        cart.items.push({ ...product, quantity: parseInt(quantity) });
    }

    recalculateCart(cart);
    res.status(200).json({ message: "Product added to cart.", cart });
});

/**
 * POST /cart/remove
 * Body: { productId: number }
 * Removes one unit or the whole item if quantity becomes zero.
 */
app.post('/cart/remove', (req, res) => {
    const { productId } = req.body;
    const { cart } = req.session;
    
    const itemIndex = cart.items.findIndex(item => item.id === productId);

    if (itemIndex === -1) {
        return res.status(404).json({ error: "Item not in cart." });
    }

    if (cart.items[itemIndex].quantity > 1) {
        cart.items[itemIndex].quantity -= 1;
    } else {
        cart.items.splice(itemIndex, 1);
    }

    recalculateCart(cart);
    res.status(200).json({ message: "Item updated/removed from cart.", cart });
});

/**
 * DELETE /cart/clear
 * Empties the current session's cart.
 */
app.delete('/cart/clear', (req, res) => {
    req.session.cart = {
        items: [],
        totalPrice: 0
    };
    res.status(200).json({ message: "Cart cleared.", cart: req.session.cart });
});

app.listen(PORT, () => {
    console.log(`Cart Backend Server is running on http://localhost:${PORT}`);
});
