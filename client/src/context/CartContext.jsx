import React, { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cartItems');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    useEffect(() => {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (product, qty = 1) => {
        setCartItems(prevItems => {
            const existItem = prevItems.find(x => x._id === product._id);
            if (existItem) {
                return prevItems.map(x =>
                    x._id === product._id ? { ...x, qty: x.qty + qty } : x
                );
            } else {
                return [...prevItems, { ...product, qty }];
            }
        });
        // Removed blocking alert for better UX
    };

    const removeFromCart = (id) => {
        setCartItems(prevItems => prevItems.filter(x => x._id !== id));
    };

    const updateQty = (id, validQty) => {
        setCartItems(prevItems =>
            prevItems.map(x =>
                x._id === id ? { ...x, qty: Math.max(1, validQty) } : x
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
    };

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};
