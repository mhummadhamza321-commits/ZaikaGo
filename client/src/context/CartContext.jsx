import localImages from "../utils/foodImages";
import { createContext, useEffect, useRef, useState } from "react";
import axios from "axios";

export const CartContext = createContext();

const API_BASE = "http://localhost:5000/api/cart";
const VITE_ORIGIN = "http://localhost:5173";

const resolveImageUrl = (image) => {
    if (!image) return "";
    if (/^https?:\/\//i.test(image)) return image;
    return `${VITE_ORIGIN}${image}`;
};

export function CartProvider({ children }) {
    const [cartItems, setCartItems] = useState([]);
    const cartItemsRef = useRef(cartItems);

    useEffect(() => {
        cartItemsRef.current = cartItems;
    }, [cartItems]);

    const authHeaders = () => {
        const token = localStorage.getItem("token");
        if (!token) return null;
        return { Authorization: `Bearer ${token}` };
    };

    const handleAuthError = (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            setCartItems([]);
        }
    };

    const fetchCart = async () => {
        try {
            const headers = authHeaders();
            if (!headers) {
                setCartItems([]);
                return;
            }

            const response = await axios.get(API_BASE, { headers });

            const formattedCart = response.data.cart.map((item) => ({
                ...item.food,
                quantity: item.quantity,
                cartId: item._id,
                image: localImages[item.food.name] || resolveImageUrl(item.food.image),
            }));

            setCartItems(formattedCart);
        } catch (error) {
            handleAuthError(error);
            console.error(
                "Failed to fetch cart:",
                error.response?.data || error.message
            );
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);


    const addToCart = async (food, quantity = 1) => {
        try {
            const headers = authHeaders();
            if (!headers) return;

            await axios.post(
                API_BASE,
                {
                    food: food._id,
                    quantity: quantity,
                },
                { headers }
            );

            await fetchCart();
        } catch (error) {
            handleAuthError(error);
            console.error(
                "Failed to add to cart:",
                error.response?.data || error.message
            );
        }
    };


    const increaseQuantity = async (cartId) => {
        try {
            const headers = authHeaders();
            if (!headers) return;

            const current = cartItemsRef.current.find(
                (i) => i.cartId === cartId
            );
            if (!current) return;

            const newQuantity = current.quantity + 1;

            await axios.put(
                `${API_BASE}/${cartId}`,
                { quantity: newQuantity },
                { headers }
            );

            setCartItems((prev) =>
                prev.map((item) =>
                    item.cartId === cartId
                        ? { ...item, quantity: newQuantity }
                        : item
                )
            );
        } catch (error) {
            handleAuthError(error);
            console.error(
                "Failed to increase quantity:",
                error.response?.data || error.message
            );
        }
    };

    const decreaseQuantity = async (cartId) => {
        try {
            const headers = authHeaders();
            if (!headers) return;

            const current = cartItemsRef.current.find(
                (i) => i.cartId === cartId
            );
            if (!current) return;

            const newQuantity = current.quantity - 1;

            if (newQuantity <= 0) {
                await axios.delete(`${API_BASE}/${cartId}`, { headers });
                setCartItems((prev) =>
                    prev.filter((item) => item.cartId !== cartId)
                );
                return;
            }

            await axios.put(
                `${API_BASE}/${cartId}`,
                { quantity: newQuantity },
                { headers }
            );

            setCartItems((prev) =>
                prev.map((item) =>
                    item.cartId === cartId
                        ? { ...item, quantity: newQuantity }
                        : item
                )
            );
        } catch (error) {
            handleAuthError(error);
            console.error(
                "Failed to decrease quantity:",
                error.response?.data || error.message
            );
        }
    };

    const removeFromCart = async (cartId) => {
        try {
            const headers = authHeaders();
            if (!headers) return;

            await axios.delete(`${API_BASE}/${cartId}`, { headers });

            setCartItems((prev) =>
                prev.filter((item) => item.cartId !== cartId)
            );
        } catch (error) {
            handleAuthError(error);
            console.error(
                "Failed to remove cart item:",
                error.response?.data || error.message
            );
        }
    };

    return (
        <CartContext.Provider
            value={{
                cartItems,
                addToCart,
                increaseQuantity,
                decreaseQuantity,
                removeFromCart,
                fetchCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}