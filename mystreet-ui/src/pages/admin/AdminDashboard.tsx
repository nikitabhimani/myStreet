import { useEffect, useState } from "react";
import API from "../../api/api";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import {
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaBox,
  FaSpinner,
} from "react-icons/fa";

export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get("/api/orders/all");
      setOrders(res.data);
    } catch {
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.totalCost, 0);

  const deliveredRevenue = orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((sum, o) => sum + o.totalCost, 0);

  const pendingRevenue = orders
    .filter((o) => o.status === "PLACED" || o.status === "SHIPPED")
    .reduce((sum, o) => sum + o.totalCost, 0);

  const cancelledRevenue = orders
    .filter((o) => o.status === "CANCELLED")
    .reduce((sum, o) => sum + o.totalCost, 0);

  const totalOrders = orders.length;
  const deliveredOrders = orders.filter((o) => o.status === "DELIVERED").length;
  const pendingOrders = orders.filter(
    (o) => o.status === "PLACED" || o.status === "SHIPPED"
  ).length;

  const revenueByDate: any = {};

  orders.forEach((order) => {
    const date = order.orderDate.split("T")[0];

    if (!revenueByDate[date]) {
      revenueByDate[date] = 0;
    }

    if (order.status !== "CANCELLED") {
      revenueByDate[date] += order.totalCost;
    }
  });

  const productRevenue: any = {};

  orders.forEach((order) => {
    if (order.status === "CANCELLED") return;

    order.items.forEach((item: any) => {
      if (!productRevenue[item.productName]) {
        productRevenue[item.productName] = 0;
      }

      productRevenue[item.productName] += item.itemTotal;
    });
  });

  const topProducts = Object.entries(productRevenue)
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 5);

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
            <p className="text-gray-600 font-semibold">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  const StatCard = ({ icon: Icon, label, value, color, trend }: any) => (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="card p-6 hover:shadow-lg transition-all"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium mb-2">{label}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className="text-xs text-green-600 font-semibold mt-2 flex items-center gap-1">
              <FaChartLine className="text-sm" /> {trend}% increase
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center text-white`}>
          <Icon className="text-xl" />
        </div>
      </div>
    </motion.div>
  );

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
            Admin Dashboard
          </h1>
          <p className="text-gray-600">
            Welcome back! Here's your business overview.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6"
        >
          <StatCard
            icon={FaChartLine}
            label="Total Revenue"
            value={`₹${totalRevenue.toFixed(0)}`}
            color="from-primary-500 to-primary-600"
            trend={15}
          />

          <StatCard
            icon={FaCheckCircle}
            label="Delivered Revenue"
            value={`₹${deliveredRevenue.toFixed(0)}`}
            color="from-green-500 to-emerald-600"
            trend={12}
          />

          <StatCard
            icon={FaClock}
            label="Pending Revenue"
            value={`₹${pendingRevenue.toFixed(0)}`}
            color="from-orange-500 to-amber-600"
            trend={8}
          />

          <StatCard
            icon={FaTimesCircle}
            label="Cancelled Amount"
            value={`₹${cancelledRevenue.toFixed(0)}`}
            color="from-red-500 to-pink-600"
            trend={-5}
          />
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Orders Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="card p-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FaBox className="text-primary-600" />
                Order Overview
              </h2>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {totalOrders}
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                  <p className="text-sm text-gray-600 mb-1">Delivered</p>
                  <p className="text-2xl font-bold text-green-600">
                    {deliveredOrders}
                  </p>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                  <p className="text-sm text-gray-600 mb-1">Pending</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {pendingOrders}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Revenue by Date */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="card p-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FaChartLine className="text-primary-600" />
                Revenue by Date
              </h2>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {Object.entries(revenueByDate)
                  .sort((a: any, b: any) => {
                    const dateA = new Date(a[0]);
                    const dateB = new Date(b[0]);
                    return dateB.getTime() - dateA.getTime();
                  })
                  .map(([date, amount]: any) => (
                    <motion.div
                      key={date}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors border-b border-gray-100 last:border-0"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">
                          {new Date(date).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary-600">
                          ₹{amount.toFixed(0)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="card p-6 h-fit sticky top-24"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <FaChartLine className="text-primary-600" />
              Top Products
            </h2>

            <div className="space-y-4">
              {topProducts.length > 0 ? (
                topProducts.map(([name, amount]: any, index: number) => (
                  <motion.div
                    key={name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="p-4 bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg border border-primary-100"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-600 mb-1">
                          #{index + 1}
                        </p>
                        <p className="font-semibold text-gray-900 line-clamp-2">
                          {name}
                        </p>
                      </div>
                      <span className="ml-2 px-3 py-1 bg-primary-600 text-white text-xs font-bold rounded-lg">
                        ₹{amount.toFixed(0)}
                      </span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No product data available
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}