import api from "../api/api";
import { useNavigate } from "react-router-dom";
import { useCart } from "../cart/CartContext";
import { motion } from "framer-motion";
import {
  FaShoppingCart,
  FaArrowLeft,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaUser,
  FaTruck,
  FaLock,
  FaBox,
  FaSpinner,
  FaCreditCard,
} from "react-icons/fa";
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { toast } from "react-toastify";

import MockPayment from "./MockPayment";

const ADDRESS_STORAGE_KEY = "checkoutAddress";

const defaultAddress = {
  fullName: "",
  phoneNumber: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();
  const safeCart = Array.isArray(cart) ? cart : [];
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState(() => {
    const saved = localStorage.getItem(ADDRESS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultAddress;
  });
  const [showPayment, setShowPayment] = useState(false);

  const getId = (item: any) => item.productId || item.id;

  const subtotal = safeCart.reduce(
    (sum, i) => sum + (i.price || 0) * i.quantity,
    0
  );
  const shipping = subtotal > 500 ? 0 : 50;
  const total = subtotal + shipping;

  useEffect(() => {
    localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(address));
  }, [address]);

  const handleAddressChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setAddress((prev: typeof defaultAddress) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateAddress = () => {
    const requiredFields: Array<keyof typeof defaultAddress> = [
      "fullName",
      "phoneNumber",
      "addressLine1",
      "city",
      "state",
      "postalCode",
      "country",
    ];

    const missingField = requiredFields.find((field) => !String(address[field] || "").trim());

    if (missingField) {
      toast.error("Please complete all required address fields.");
      return false;
    }

    return true;
  };

  const handlePlaceOrder = () => {
    if (!safeCart.length || !validateAddress()) return;

    setShowPayment(true);
  };

  const handleSuccess = async (paymentData: { transactionId: string; amount: number }) => {
    console.log("Payment success", paymentData);

    setLoading(true);

    try {
      const response = await api.post("/api/orders/place", {
        shippingAddress: address,
      });

      setShowPayment(false);
      clearCart();
      toast.success("Order placed successfully!");
      navigate("/order-success", {
        state: {
          order: response.data,
          payment: paymentData,
        },
      });
    } catch (err) {
      console.error("Order failed", err);
      toast.error("Failed to place order. Please try again.");
      setShowPayment(false);
    } finally {
      setLoading(false);
    }
  };

  const handleFailure = () => {
    setShowPayment(false);
    setLoading(false);
    toast.error("Payment failed. Your order was not placed.");
  };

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
              Add items before proceeding to checkout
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
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate("/cart")}
            className="flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 font-medium"
          >
            <FaArrowLeft /> Back to Cart
          </button>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Order Review
          </h1>
          <p className="text-gray-600 flex items-center gap-2">
            <FaLock className="text-green-600" />
            Your payments and data are secured
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order Items */}
          <div className="lg:col-span-2">
            {/* Progress Indicator */}
            {/* <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <div className="flex items-center gap-4 px-6 py-4 bg-white card">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Cart</p>
                    <p className="text-sm text-gray-600">Review your items</p>
                  </div>
                </div>
                <div className="w-12 h-0.5 bg-primary-600"></div>
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                    •
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Review</p>
                    <p className="text-sm text-gray-600">Confirm order</p>
                  </div>
                </div>
              </div>
            </motion.div> */}

            {/* Items */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-4 mb-6"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Order Items
              </h2>

              {safeCart.map((item: any, index: number) => {
                const id = getId(item);
                const qty = item.quantity;
                const itemTotal = (item.price || 0) * qty;

                return (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="card p-6 flex gap-6 hover:shadow-lg transition-all"
                  >
                    {/* Product Image */}
                    <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                      {item.productName?.charAt(0) || "P"}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-900 mb-1">
                        {item.productName || "Product"}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3">
                        Unit Price: ₹{(item.price || 0).toFixed(2)}
                      </p>

                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Quantity:</span>
                        <span className="badge-primary">{qty}</span>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="text-right">
                      <p className="text-sm text-gray-600 mb-2">Total</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ₹{itemTotal.toFixed(2)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Delivery Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="card p-6 flex items-start gap-4 bg-blue-50 border-l-4 border-primary-600 mb-6"
            >
              <FaTruck className="text-primary-600 text-2xl flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Free Delivery
                </h3>
                <p className="text-sm text-gray-600">
                  Your order qualifies for free shipping! Estimated delivery in
                  3-5 business days.
                </p>
                <p className="text-sm text-gray-600">
                  Enter Delivery Address below to confirm and place your order.
                </p>
              </div>
            </motion.div>

            {/* Shipping Address */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="card p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center">
                  <FaMapMarkerAlt />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Delivery Address
                  </h2>
                  <p className="text-sm text-gray-600">
                    This address will be saved with your order
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <FaUser className="text-primary-600" /> Full Name
                  </span>
                  <input
                    name="fullName"
                    value={address.fullName}
                    onChange={handleAddressChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Enter receiver name"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <FaPhoneAlt className="text-primary-600" /> Phone Number
                  </span>
                  <input
                    name="phoneNumber"
                    value={address.phoneNumber}
                    onChange={handleAddressChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Enter contact number"
                  />
                </label>

                <label className="block md:col-span-2">
                  <span className="text-sm font-semibold text-gray-700 mb-2 block">
                    Address Line 1
                  </span>
                  <input
                    name="addressLine1"
                    value={address.addressLine1}
                    onChange={handleAddressChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="House no, street, area"
                  />
                </label>

                <label className="block md:col-span-2">
                  <span className="text-sm font-semibold text-gray-700 mb-2 block">
                    Address Line 2
                  </span>
                  <textarea
                    name="addressLine2"
                    value={address.addressLine2}
                    onChange={handleAddressChange}
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Apartment, landmark, optional notes"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-gray-700 mb-2 block">
                    City
                  </span>
                  <input
                    name="city"
                    value={address.city}
                    onChange={handleAddressChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="City"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-gray-700 mb-2 block">
                    State
                  </span>
                  <input
                    name="state"
                    value={address.state}
                    onChange={handleAddressChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="State"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-gray-700 mb-2 block">
                    Postal Code
                  </span>
                  <input
                    name="postalCode"
                    value={address.postalCode}
                    onChange={handleAddressChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="PIN / ZIP code"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-gray-700 mb-2 block">
                    Country
                  </span>
                  <input
                    name="country"
                    value={address.country}
                    onChange={handleAddressChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Country"
                  />
                </label>
              </div>
            </motion.div>
          </div>

          {/* Order Summary Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="lg:col-span-1"
          >
            <div className="card p-6 sticky top-24 space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Order Summary
              </h2>

              {/* Items Count */}
              <div className="flex items-center gap-2 pb-4 border-b border-gray-200">
                <FaBox className="text-primary-600" />
                <span className="text-gray-600">
                  {safeCart.length} item{safeCart.length !== 1 ? "s" : ""} in
                  order
                </span>
              </div>

              {/* Breakdown */}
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
                    className={`font-semibold ${shipping === 0 ? "text-green-600" : "text-gray-900"
                      }`}
                  >
                    {shipping === 0 ? "Free" : `₹${shipping.toFixed(2)}`}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-900 mb-2">
                  Delivering To
                </p>
                <p className="text-sm text-gray-700">
                  {address.fullName || "Add your name"}
                </p>
                <p className="text-sm text-gray-600">
                  {address.addressLine1 || "Add address details"}
                </p>
                <p className="text-sm text-gray-600">
                  {[address.city, address.state, address.postalCode]
                    .filter(Boolean)
                    .join(", ") || "City, state and postal code"}
                </p>
                <p className="text-sm text-gray-600">
                  {address.phoneNumber || "Add contact number"}
                </p>
              </div>

              {/* Total */}
              <div className="bg-gradient-to-r from-primary-50 to-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 font-semibold">
                    Total Amount
                  </span>
                  <span className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent">
                    ₹{total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Security Badge */}
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <FaLock className="text-green-600" />
                <span>Secure Payment</span>
              </div>

              {/* Place Order Button */}
              <motion.button
                whileHover={!loading ? { scale: 1.02 } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full btn-primary py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <FaCreditCard /> Place Order
                  </>
                )}
              </motion.button>

              {/* Continue Shopping */}
              <button
                onClick={() => navigate("/")}
                disabled={loading}
                className="w-full btn-secondary py-3 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue Shopping
              </button>

            </div>
          </motion.div>
        </div>
      </div>

      <MockPayment
        open={showPayment}
        amount={total}
        onSuccess={handleSuccess}
        onFailure={handleFailure}
        onClose={() => {
          setShowPayment(false);
          setLoading(false);
        }}
      />
    </div>
  );
}
