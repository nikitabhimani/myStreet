import { useEffect, useState, useRef } from "react";
import API from "../api/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBox,
  FaClock,
  FaTruck,
  FaCheckCircle,
  FaTimesCircle,
  FaChevronDown,
  FaHome,
  FaBan,
  FaSpinner,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Orders() {
  const fetched = useRef(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(null);
  const navigate = useNavigate();

  const toggle = (id: number) => {
    setExpanded(expanded === id ? null : id);
  };

  const fetchOrders = async () => {
    try {
      const res = await API.get("/api/orders/my");
      setOrders(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    fetchOrders();
  }, []);

  const cancelOrder = async (orderId: number) => {
    if (!window.confirm("Cancel this order?")) return;

    try {
      setCancellingOrderId(orderId);
      await API.put(`/api/orders/cancel/${orderId}`);
      toast.success("Order cancelled successfully");
      await fetchOrders();
    } catch (error) {
      console.error("Failed to cancel order", error);
      toast.error("Failed to cancel order");
    } finally {
      setCancellingOrderId(null);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "PLACED":
        return {
          color: "from-blue-400 to-cyan-500",
          icon: FaClock,
          label: "Order Placed",
          bgLight: "bg-blue-50 border-blue-200",
          badgeBg: "bg-blue-100 text-blue-700",
        };
      case "SHIPPED":
        return {
          color: "from-purple-400 to-pink-500",
          icon: FaTruck,
          label: "Shipped",
          bgLight: "bg-purple-50 border-purple-200",
          badgeBg: "bg-purple-100 text-purple-700",
        };
      case "DELIVERED":
        return {
          color: "from-green-400 to-emerald-500",
          icon: FaCheckCircle,
          label: "Delivered",
          bgLight: "bg-green-50 border-green-200",
          badgeBg: "bg-green-100 text-green-700",
        };
      case "CANCELLED":
        return {
          color: "from-red-400 to-pink-500",
          icon: FaTimesCircle,
          label: "Cancelled",
          bgLight: "bg-red-50 border-red-200",
          badgeBg: "bg-red-100 text-red-700",
        };
      default:
        return {
          color: "from-gray-400 to-gray-500",
          icon: FaBox,
          label: "Unknown",
          bgLight: "bg-gray-50 border-gray-200",
          badgeBg: "bg-gray-100 text-gray-700",
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="card p-12 text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="inline-block"
            >
              <FaBox className="text-4xl text-primary-600 mb-4" />
            </motion.div>
            <p className="text-gray-600 font-semibold">Loading your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!loading && !orders.length) {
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
              <FaBox className="text-4xl text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              No orders yet
            </h2>
            <p className="text-gray-600 mb-8">
              Your orders will appear here once you make a purchase
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/")}
              className="btn-primary flex items-center justify-center gap-2 mx-auto"
            >
              <FaHome /> Start Shopping
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Orders</h1>
          <p className="text-gray-600">
            {orders.length} order{orders.length !== 1 ? "s" : ""} placed
          </p>
        </motion.div>

        {/* Orders List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          <AnimatePresence>
            {orders.map((order: any, index: number) => {
              const statusInfo = getStatusInfo(order.status);
              const StatusIcon = statusInfo.icon;

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="overflow-hidden"
                >
                  <div className="card hover:shadow-lg transition-all">
                    {/* Order Header */}
                    <button
                      onClick={() => toggle(order.id)}
                      className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      {/* Left: Order Info */}
                      <div className="flex items-center gap-6 flex-1 text-left">
                        {/* Status Icon */}
                        <div
                          className={`w-14 h-14 rounded-full bg-gradient-to-br ${statusInfo.color} flex items-center justify-center text-white shadow-md`}
                        >
                          <StatusIcon className="text-xl" />
                        </div>

                        {/* Order Details */}
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-1">
                            Order #{order.id}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {order.items?.length || 0} item
                            {order.items?.length !== 1 ? "s" : ""}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(order.orderDate).toLocaleDateString(
                              "en-IN",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Right: Price and Status */}
                      <div className="text-right flex items-center gap-6">
                        <div>
                          <p className="text-2xl font-bold text-gray-900">
                            ₹{(order.totalCost || 0).toFixed(2)}
                          </p>
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.badgeBg} mt-2`}
                          >
                            <StatusIcon className="text-sm" />
                            {statusInfo.label}
                          </span>
                        </div>

                        {order.status === "PLACED" && (
                          <motion.button
                            whileHover={cancellingOrderId !== order.id ? { scale: 1.05 } : {}}
                            whileTap={cancellingOrderId !== order.id ? { scale: 0.95 } : {}}
                            onClick={(event) => {
                              event.stopPropagation();
                              cancelOrder(order.id);
                            }}
                            disabled={cancellingOrderId === order.id}
                            className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {cancellingOrderId === order.id ? (
                              <>
                                <FaSpinner className="animate-spin" />
                                Cancelling...
                              </>
                            ) : (
                              <>
                                <FaBan />
                                Cancel Order
                              </>
                            )}
                          </motion.button>
                        )}

                        <motion.div
                          animate={{
                            rotate: expanded === order.id ? 180 : 0,
                          }}
                          transition={{ duration: 0.3 }}
                        >
                          <FaChevronDown className="text-gray-400 text-lg" />
                        </motion.div>
                      </div>
                    </button>

                    {/* Order Details (Expandable) */}
                    <AnimatePresence>
                      {expanded === order.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className={`border-t ${statusInfo.bgLight} border`}
                        >
                          <div className="p-6 space-y-4">
                            {order.shippingAddress && (
                              <div className="bg-white rounded-lg border border-gray-100 p-4">
                                <h4 className="font-semibold text-gray-900 mb-2">
                                  Delivery Address
                                </h4>
                                <p className="text-sm text-gray-700">
                                  {order.shippingAddress.fullName}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {order.shippingAddress.phoneNumber}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {order.shippingAddress.addressLine1}
                                </p>
                                {order.shippingAddress.addressLine2 && (
                                  <p className="text-sm text-gray-600">
                                    {order.shippingAddress.addressLine2}
                                  </p>
                                )}
                                <p className="text-sm text-gray-600">
                                  {[
                                    order.shippingAddress.city,
                                    order.shippingAddress.state,
                                    order.shippingAddress.postalCode,
                                    order.shippingAddress.country,
                                  ]
                                    .filter(Boolean)
                                    .join(", ")}
                                </p>
                              </div>
                            )}

                            {/* Items */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-4">
                                Order Items
                              </h4>
                              <div className="space-y-3">
                                {order.items.map((item: any, itemIndex: number) => (
                                  <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: itemIndex * 0.05 }}
                                    className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100"
                                  >
                                    <div className="flex items-center gap-4 flex-1">
                                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center font-bold text-gray-700">
                                        {item.productName?.charAt(0) || "P"}
                                      </div>
                                      <div>
                                        <p className="font-semibold text-gray-900">
                                          {item.productName}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                          Qty: {item.quantity}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="text-right">
                                      <p className="text-sm text-gray-600 mb-1">
                                        ₹{item.price} × {item.quantity}
                                      </p>
                                      <p className="font-semibold text-gray-900">
                                        ₹{(item.itemTotal || 0).toFixed(2)}
                                      </p>
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                            </div>

                            {/* Summary */}
                            <div className="border-t border-current border-opacity-20 pt-4">
                              <div className="flex justify-between items-center">
                                <p className="font-semibold text-gray-900">
                                  Total Amount
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                  ₹{(order.totalCost || 0).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
