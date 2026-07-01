import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/api";
import { useCart } from "../cart/CartContext";
import { useAuth } from "../auth/AuthContext";
import { motion } from "framer-motion";
import {
  FaShoppingCart,
  FaArrowLeft,
  FaSpinner,
  FaHome,
} from "react-icons/fa";
import { toast } from "react-toastify";

export default function ProductDetail() {
  const { productId } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    API.get(`/api/products/${productId}`)
      .then((res) => {
        setProduct(res.data);
      })
      .catch((err) => {
        console.error("Failed to fetch product", err);
        toast.error("Failed to load product");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [productId]);

  const handleAddToCart = () => {
    if (!user) {
      toast.info("Login to add items to cart");
      navigate("/login");
      return;
    }

    setAdding(true);
    try {
      addToCart(product.id);
      toast.success("Added to cart!");
    } catch (error) {
      toast.error("Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="inline-block"
            >
              <FaSpinner className="text-4xl text-primary-600 mb-4" />
            </motion.div>
            <p className="text-gray-600 font-semibold">Loading product...</p>
          </motion.div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-6">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Product not found
            </h2>
            <p className="text-gray-600 mb-8">
              The product you're looking for doesn't exist
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/")}
              className="btn-primary flex items-center justify-center gap-2 mx-auto"
            >
              <FaHome /> Back to Home
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  const colors = [
    "from-blue-400 to-cyan-500",
    "from-purple-400 to-pink-500",
    "from-orange-400 to-red-500",
    "from-green-400 to-emerald-500",
    "from-indigo-400 to-purple-500",
    "from-rose-400 to-pink-500",
  ];

  const randomColor = colors[product.id % colors.length];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
          >
            <FaArrowLeft /> Back to Products
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid md:grid-cols-2 gap-10 items-center"
        >
          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="card p-8 md:p-0 overflow-hidden"
          >
            <div
              className={`h-96 md:h-[500px] bg-gradient-to-br ${randomColor} rounded-xl flex items-center justify-center`}
            >
              <div className="text-8xl font-bold text-white drop-shadow-lg">
                {product.name?.charAt(0).toUpperCase()}
              </div>
            </div>
          </motion.div>

          {/* Product Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Name */}
            <h1 className="text-4xl md:text-3xl font-bold text-gray-900 mb-4">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mb-4">
              <span className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
                ₹{(product.price || 0).toFixed(2)}
              </span>
            </div>

            {/* Rating/Status */}
            <div className="flex items-center gap-4 mb-4">
              <div className="badge-primary">In Stock</div>
              <span className="text-sm text-gray-600">Product ID: #{product.id}</span>
            </div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mb-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Description
              </h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                {product.description || "No description available"}
              </p>
            </motion.div>

            {/* Features */}
            {/* <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8"
            >
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FaCheck className="text-green-600" />
                Why choose this product?
              </h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-center gap-2">
                  <span className="text-primary-600">✓</span> Premium quality
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary-600">✓</span> Fast shipping
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary-600">✓</span> 100% authentic
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary-600">✓</span> Easy returns
                </li>
              </ul>
            </motion.div> */}

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="space-y-3"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddToCart}
                disabled={adding}
                className="w-full btn-primary py-4 text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {adding ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <FaShoppingCart />
                    Add to Cart
                  </>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/")}
                className="w-full btn-secondary py-4 text-lg font-semibold"
              >
                Continue Shopping
              </motion.button>
            </motion.div>

            {/* Shipping Info */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="mt-6 pt-6 border-t border-gray-200"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Delivery Time</p>
                  <p className="font-semibold text-gray-900">3-5 Days</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Free Shipping</p>
                  <p className="font-semibold text-green-600">All Orders</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}