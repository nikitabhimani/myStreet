import { useEffect, useState, useRef } from "react";
import API from "../../api/api";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaChevronDown,
  FaBan,
  FaClock,
  FaTruck,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaClipboardList,
} from "react-icons/fa";

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const fetchedOrders = useRef(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get("/api/orders/all");
      setOrders(res.data);
    } catch {
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (fetchedOrders.current) return;
    fetchedOrders.current = true;
    fetchOrders();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id);
    try {
      await API.put(`/api/orders/status/${id}`, { status });
      toast.success("Order status updated");
      fetchOrders();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdating(null);
    }
  };

  const cancelOrder = async (id: number) => {
    if (!window.confirm("Cancel this order?")) return;

    setUpdating(id);
    try {
      await API.put(`/api/orders/cancel-order-admin/${id}`);
      toast.success("Order cancelled");
      fetchOrders();
    } catch {
      toast.error("Failed to cancel order");
    } finally {
      setUpdating(null);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "PLACED":
        return {
          icon: FaClock,
          color: "from-blue-400 to-cyan-500",
          label: "Placed",
          bgLight: "bg-blue-50 border-blue-200",
        };
      case "SHIPPED":
        return {
          icon: FaTruck,
          color: "from-purple-400 to-pink-500",
          label: "Shipped",
          bgLight: "bg-purple-50 border-purple-200",
        };
      case "DELIVERED":
        return {
          icon: FaCheckCircle,
          color: "from-green-400 to-emerald-500",
          label: "Delivered",
          bgLight: "bg-green-50 border-green-200",
        };
      case "CANCELLED":
        return {
          icon: FaTimesCircle,
          color: "from-red-400 to-pink-500",
          label: "Cancelled",
          bgLight: "bg-red-50 border-red-200",
        };
      default:
        return {
          icon: FaClipboardList,
          color: "from-gray-400 to-gray-500",
          label: status,
          bgLight: "bg-gray-50 border-gray-200",
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="card p-12 text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="inline-block"
            >
              <FaSpinner className="text-4xl text-primary-600 mb-4" />
            </motion.div>
            <p className="text-gray-600 font-semibold">Loading orders...</p>
          </div>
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            All Orders
          </h1>
          <p className="text-gray-600">
            Manage and update order status
          </p>
        </motion.div>

        {/* Orders List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-4"
        >
          <AnimatePresence>
            {orders.length > 0 ? (
              orders.map((order, index) => {
                const statusInfo = getStatusInfo(order.status);
                const StatusIcon = statusInfo.icon;

                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="card overflow-hidden hover:shadow-lg transition-all"
                  >
                    {/* Order Header */}
                    <div className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                      {/* Left: Order Info */}
                      <div className="flex items-center gap-4 flex-1">
                        <div
                          className={`w-14 h-14 rounded-full bg-gradient-to-br ${statusInfo.color} flex items-center justify-center text-white shadow-md flex-shrink-0`}
                        >
                          <StatusIcon className="text-xl" />
                        </div>

                        <div>
                          <p className="font-semibold text-gray-900 text-lg">
                            Order #{order.id}
                          </p>
                          <p className="text-sm text-gray-600">
                            {order.userEmail}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(order.orderDate).toLocaleDateString("en-IN", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>

                      {/* Right: Status and Actions */}
                      <div className="flex items-center gap-4">
                        {/* Status Dropdown */}
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          disabled={updating === order.id}
                          className={`px-4 py-2 rounded-lg font-semibold border-2 border-current border-opacity-30 bg-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-sm ${
                            order.status === "PLACED"
                              ? "text-blue-700"
                              : order.status === "SHIPPED"
                              ? "text-purple-700"
                              : order.status === "DELIVERED"
                              ? "text-green-700"
                              : "text-red-700"
                          }`}
                        >
                          <option value="PLACED">PLACED</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>

                        {/* Cancel Button */}
                        {order.status !== "CANCELLED" && (
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => cancelOrder(order.id)}
                            disabled={updating === order.id}
                            className="p-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Cancel Order"
                          >
                            {updating === order.id ? (
                              <FaSpinner className="animate-spin" />
                            ) : (
                              <FaBan />
                            )}
                          </motion.button>
                        )}

                        {/* Expand Button */}
                        <motion.button
                          onClick={() =>
                            setExpanded(expanded === order.id ? null : order.id)
                          }
                          animate={{
                            rotate: expanded === order.id ? 180 : 0,
                          }}
                          transition={{ duration: 0.3 }}
                          className="p-3 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <FaChevronDown className="text-gray-500" />
                        </motion.button>
                      </div>
                    </div>

                    {/* Summary Line */}
                    <div className="px-6 py-3 bg-gradient-to-r from-gray-50 to-transparent flex justify-between items-center border-t border-gray-100">
                      <span className="text-sm font-semibold text-gray-600">
                        {order.items?.length || 0} item
                        {order.items?.length !== 1 ? "s" : ""}
                      </span>
                      <span className="text-xl font-bold text-gray-900">
                        ₹{(order.totalCost || 0).toFixed(2)}
                      </span>
                    </div>

                    {/* Order Items (Expandable) */}
                    <AnimatePresence>
                      {expanded === order.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className={`border-t ${statusInfo.bgLight} border`}
                        >
                          <div className="p-6 space-y-3">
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

                            {/* Total */}
                            <div className="border-t border-gray-200 pt-4 mt-4 flex justify-between items-center">
                              <p className="font-semibold text-gray-900">
                                Order Total
                              </p>
                              <p className="text-2xl font-bold text-gray-900">
                                ₹{(order.totalCost || 0).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            ) : (
              <div className="card p-12 text-center">
                <FaClipboardList className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No orders found
                </h3>
                <p className="text-gray-500">
                  Orders will appear here once customers place them
                </p>
              </div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
