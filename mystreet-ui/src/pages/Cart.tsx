import { useCart } from "../cart/CartContext";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaShoppingCart,
  FaBox,
  FaTrash,
  FaArrowLeft,
  FaPlus,
  FaMinus,
  FaCheckCircle,
} from "react-icons/fa";
import { toast } from "react-toastify";

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, removeFromCart, fetchCart } = useCart();

  const safeCart = Array.isArray(cart) ? cart : [];

  const [quantities, setQuantities] = useState<any>({});

  const getId = (item: any) => item.productId || item.id;

  useEffect(() => {
    const initialQty: any = {};

    safeCart.forEach((item: any) => {
      const id = getId(item);
      initialQty[id] = item.quantity || 1;
    });

    setQuantities(initialQty);
  }, [cart]);

  const updateQuantityAPI = async (productId: number, quantity: number) => {
    try {
      await API.put("/api/cart/update", {
        productId,
        quantity,
      });
      fetchCart();
    } catch (err) {
      console.error("Failed to update quantity", err);
    }
  };

  const increaseQty = (id: number) => {
    setQuantities((prev: any) => {
      const newQty = (prev[id] ?? 1) + 1;
      updateQuantityAPI(id, newQty);
      return {
        ...prev,
        [id]: newQty,
      };
    });
  };

  const decreaseQty = (id: number) => {
    setQuantities((prev: any) => {
      const newQty = Math.max((prev[id] ?? 1) - 1, 1);
      updateQuantityAPI(id, newQty);
      return {
        ...prev,
        [id]: newQty,
      };
    });
  };

  const handleRemove = (id: number) => {
    removeFromCart(id);
    toast.success("Item removed from cart");
  };

  const subtotal = safeCart.reduce((total: number, item: any) => {
    const id = getId(item);
    const qty = quantities[id] ?? 1;
    return total + (item.price || 0) * qty;
  }, 0);

  const shipping = subtotal > 0 ? (subtotal > 500 ? 0 : 50) : 0;
  const total = subtotal + shipping;

  if (!safeCart.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-6">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
              <FaShoppingCart className="text-4xl text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added anything yet. Let's explore and find
              something great!
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/")}
              className="btn-primary flex items-center justify-center gap-2 mx-auto"
            >
              <FaArrowLeft /> Continue Shopping
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium"
          >
            <FaArrowLeft /> Continue Shopping
          </button>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Shopping Cart
          </h1>
          <p className="text-gray-600">
            {safeCart.length} item{safeCart.length !== 1 ? "s" : ""} in your cart
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-4"
            >
              <AnimatePresence>
                {safeCart.map((item: any, index: number) => {
                  const id = getId(item);
                  const qty = quantities[id] ?? 1;
                  const itemTotal = (item.price || 0) * qty;

                  return (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="card p-6 flex gap-6 hover:shadow-lg transition-all"
                    >
                      {/* Product Image */}
                      <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                        {item.productName?.charAt(0) || "P"}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-900 mb-1">
                          {item.productName || "Product"}
                        </h3>
                        <p className="text-primary-600 font-bold text-lg mb-4">
                          ₹{(item.price || 0).toFixed(2)}
                        </p>

                        {/* Quantity Selector */}
                        <div className="flex items-center gap-3 bg-gray-100 w-fit rounded-lg p-1">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => decreaseQty(id)}
                            className="p-2 hover:bg-white rounded transition-colors"
                          >
                            <FaMinus className="text-sm text-gray-600" />
                          </motion.button>
                          <span className="w-8 text-center font-semibold text-gray-900">
                            {qty}
                          </span>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => increaseQty(id)}
                            className="p-2 hover:bg-white rounded transition-colors"
                          >
                            <FaPlus className="text-sm text-gray-600" />
                          </motion.button>
                        </div>
                      </div>

                      {/* Price and Actions */}
                      <div className="flex flex-col items-end justify-between">
                        <div className="text-right">
                          <p className="text-sm text-gray-600 mb-1">Subtotal</p>
                          <p className="text-2xl font-bold text-gray-900">
                            ₹{itemTotal.toFixed(2)}
                          </p>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleRemove(id)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                          title="Remove from cart"
                        >
                          <FaTrash />
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="card p-6 sticky top-24 space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Order Summary
              </h2>

              {/* Summary Items */}
              <div className="space-y-3 pb-6 border-b border-gray-200">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ₹{subtotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <div className="flex items-center gap-2">
                    <span>Shipping</span>
                    {shipping === 0 && (
                      <span className="badge-success text-xs">Free</span>
                    )}
                  </div>
                  <span
                    className={`font-semibold ${
                      shipping === 0
                        ? "text-green-600"
                        : "text-gray-900"
                    }`}
                  >
                    {shipping === 0 ? "Free" : `₹${shipping.toFixed(2)}`}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="bg-gradient-to-r from-primary-50 to-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 font-semibold">Total</span>
                  <span className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent">
                    ₹{total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Shipping Info */}
              {shipping === 0 && (
                <div className="bg-green-50 p-3 rounded-lg flex items-start gap-2">
                  <FaCheckCircle className="text-green-600 text-lg flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-700">
                    <strong>Great!</strong> Free shipping available on all the orders.
                  </p>
                </div>
              )}

              {/* Checkout Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/checkout")}
                className="w-full btn-primary py-3 text-base font-semibold flex items-center justify-center gap-2"
              >
                <FaBox /> Proceed to Checkout
              </motion.button>

              {/* Continue Shopping Link */}
              <button
                onClick={() => navigate("/")}
                className="w-full btn-secondary py-3 text-base font-semibold"
              >
                Continue Shopping
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}