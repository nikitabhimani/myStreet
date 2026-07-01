import { useEffect, useState, useRef } from "react";
import API from "../../api/api";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaTimes,
  FaSpinner,
  FaBox,
} from "react-icons/fa";

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>({
    name: "",
    description: "",
    price: "",
    active: true,
  });
  const fetchedProducts = useRef(false);

  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await API.get("/api/products");
      setProducts(res.data);
    } catch {
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (fetchedProducts.current) return;
    fetchedProducts.current = true;
    fetchProducts();
  }, []);

  const saveProduct = async () => {
    if (!form.name || !form.description || !form.price) {
      toast.error("Please fill all fields");
      return;
    }

    setSaving(true);

    try {
      if (editing) {
        await API.put(`/api/products/${editing}`, form);
        toast.success("Product updated successfully");
      } else {
        await API.post("/api/products", form);
        toast.success("Product created successfully");
      }

      setForm({
        name: "",
        description: "",
        price: "",
        active: true,
      });

      setEditing(null);
      setShowForm(false);
      fetchProducts();
    } catch {
      toast.error("Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const editProduct = (p: any) => {
    setForm(p);
    setEditing(p.id);
    setShowForm(true);
  };

  const deleteProduct = async (id: number) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await API.delete(`/api/products/${id}`);
      toast.success("Product deleted successfully");
      fetchProducts();
    } catch {
      toast.error("Failed to delete product");
    }
  };

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      price: "",
      active: true,
    });
    setEditing(null);
    setShowForm(false);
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
            <p className="text-gray-600 font-semibold">Loading products...</p>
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
          className="flex items-center justify-between mb-6"
        >
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Products</h1>
            <p className="text-gray-600">
              Manage your product catalog
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <FaPlus /> Add Product
          </motion.button>
        </motion.div>

        {/* Add/Edit Form Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="card max-w-2xl w-full p-8"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editing ? "Edit Product" : "Add New Product"}
                  </h2>
                  <button
                    onClick={resetForm}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <FaTimes className="text-gray-500" />
                  </button>
                </div>

                <div className="space-y-4 mb-6">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Product Name
                    </label>
                    <input
                      placeholder="Enter product name"
                      className="input-field"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      placeholder="Enter product description"
                      className="input-field resize-none h-24"
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                    />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Price (₹)
                    </label>
                    <input
                      placeholder="Enter price"
                      type="number"
                      step="0.01"
                      className="input-field"
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                    />
                  </div>

                  {/* Active Status */}
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="active"
                      checked={form.active}
                      onChange={(e) =>
                        setForm({ ...form, active: e.target.checked })
                      }
                      className="w-5 h-5 accent-primary-600"
                    />
                    <label
                      htmlFor="active"
                      className="text-sm font-semibold text-gray-700"
                    >
                      Active
                    </label>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={saveProduct}
                    disabled={saving}
                    className="flex-1 btn-primary py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <FaSpinner className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <> {editing ? "Update Product" : "Create Product"}</>
                    )}
                  </motion.button>
                  <button
                    onClick={resetForm}
                    disabled={saving}
                    className="flex-1 btn-secondary py-3 font-semibold disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Products List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {products.map((p, index) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="card p-6 flex items-center justify-between hover:shadow-lg transition-all"
                >
                  <div className="flex items-center gap-6 flex-1">
                    {/* Product Icon */}
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-blue-500 rounded-lg flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                      {p.name?.charAt(0).toUpperCase()}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {p.name}
                      </h3>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                        {p.description}
                      </p>
                      <div className="flex items-center gap-3">
                        <span className="text-xl font-bold text-primary-600">
                          ₹{(p.price || 0).toFixed(2)}
                        </span>
                        <span
                          className={`badge ${
                            p.active ? "badge-success" : "badge-warning"
                          }`}
                        >
                          {p.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 ml-4">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => editProduct(p)}
                      className="p-3 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <FaEdit className="text-lg" />
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => deleteProduct(p.id)}
                      className="p-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <FaTrash className="text-lg" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <FaBox className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                No products yet
              </h3>
              <p className="text-gray-500">
                Create your first product to get started
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}