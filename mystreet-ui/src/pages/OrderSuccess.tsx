import { motion } from "framer-motion";
import { FaCheckCircle, FaTruck, FaArrowRight, FaBox, FaReceipt } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";

export default function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-cyan-50 flex items-center justify-center py-8 px-6">
        <div className="w-full max-w-md text-center card p-8">
          <FaReceipt className="text-5xl text-primary-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Order Confirmed
          </h1>
          <p className="text-gray-600 mb-6">
            Your latest confirmation details are available in My Orders.
          </p>
          <button
            onClick={() => navigate("/orders")}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base font-semibold"
          >
            <FaArrowRight /> View My Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-cyan-50 flex items-center justify-center py-8 px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl text-center"
      >
        {/* Success Icon */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full mb-8 shadow-lg"
        >
          <FaCheckCircle className="text-5xl text-white" />
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-4xl font-bold text-gray-900 mb-3"
        >
          Order Confirmed!
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-lg text-gray-600 mb-8"
        >
          Thank you for shopping with MyStreet
        </motion.p>

        {/* Details Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="grid md:grid-cols-2 gap-4 mb-6"
        >
          {/* Order Status */}
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="text-2xl text-green-600" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-600 font-semibold">Order Status</p>
                <p className="text-lg font-bold text-gray-900">{order.status}</p>
              </div>
            </div>
          </div>

          {/* Order Id */}
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaReceipt className="text-2xl text-blue-600" />
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-600 font-semibold">Order ID</p>
                <p className="text-lg font-bold text-gray-900">#{order.id}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          className="bg-white rounded-xl shadow-md p-6 mb-6 text-left"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <FaBox className="text-primary-600" />
              Item Summary
            </h2>
            <span className="text-sm text-gray-600">
              {order.items?.length || 0} item{order.items?.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="space-y-3">
            {order.items?.map((item: any) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">
                    {item.productName}
                  </p>
                  <p className="text-sm text-gray-600">
                    Qty: {item.quantity} x ₹{(item.price || 0).toFixed(2)}
                  </p>
                </div>
                <p className="font-bold text-gray-900">
                  ₹{(item.itemTotal || 0).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.58 }}
          className="bg-white rounded-xl shadow-md p-6 border-l-4 border-cyan-500 mb-6"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-cyan-100 rounded-lg">
              <FaTruck className="text-2xl text-cyan-700" />
            </div>
            <div className="text-left">
              <p className="text-sm text-gray-600 font-semibold">
                Expected Delivery
              </p>
              <p className="text-lg font-bold text-gray-900">3-5 Business Days</p>
              <p className="text-sm text-gray-600 mt-1">
                Total Paid: ₹{(order.totalCost || 0).toFixed(2)}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8"
        >
          <p className="text-sm text-blue-800">
            A confirmation email has been sent to your registered email address.
            You can track your order from the <strong>My Orders</strong> page.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="space-y-3"
        >
          <button
            onClick={() => navigate("/orders")}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base font-semibold"
          >
            <FaArrowRight /> View My Orders
          </button>

          <button
            onClick={() => navigate("/")}
            className="w-full btn-secondary py-3 text-base font-semibold"
          >
            Continue Shopping
          </button>
        </motion.div>

        {/* Footer Message */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="text-xs text-gray-500 mt-8"
        >
          Thank you for being a valued customer!
        </motion.p>
      </motion.div>
    </div>
  );
}
