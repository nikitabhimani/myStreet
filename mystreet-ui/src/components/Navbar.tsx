import { Link, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useCart } from "../cart/CartContext";
import { useAuth } from "../auth/AuthContext";

import {
  FaShoppingCart,
  FaUser,
  FaBars,
  FaTimes,
  FaHome,
  FaChevronDown,
  FaSignOutAlt,
  FaBox,
  FaClipboardList,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const { cart } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const path = location.pathname;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const cartTotal = Array.isArray(cart) ? cart.length : 0;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 backdrop-blur-md bg-white/95 shadow-sm">
      <nav className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link
          to={isAdmin ? "/admin" : "/"}
          className="flex items-center gap-2 group"
        >
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md group-hover:shadow-lg transition-shadow">
            M
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
            MyStreet
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {user && !isAdmin && path !== "/" && (
            <Link
              to="/"
              className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
              title="Home"
            >
              <FaHome size={18} />
              <span className="text-sm font-medium">Home</span>
            </Link>
          )}

          {isAdmin && path !== "/admin" && (
            <Link
              to="/admin"
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <FaHome size={18} className="text-primary-600" />
              <span className="font-medium">Home</span>
            </Link>
          )}

          {/* Cart Link */}
          {user && !isAdmin && (
            <Link to="/cart" className="relative group">
              <div className="flex items-center gap-2 text-gray-600 group-hover:text-primary-600 transition-colors">
                <FaShoppingCart size={18} />
                <span className="text-sm font-medium">Cart</span>
              </div>
              {cartTotal > 0 && (
                <span className="absolute -top-2 -right-4 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md animate-pulse">
                  {cartTotal}
                </span>
              )}
            </Link>
          )}

          {/* Guest Links */}
          {!user && (
            <>
              <Link
                to="/login"
                className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="btn-primary text-sm"
              >
                Register
              </Link>
            </>
          )}

          {/* Profile Dropdown */}
          {user && (
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors group"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  {user.name?.split(" ")[0]}
                </span>
                <FaChevronDown
                  size={12}
                  className={`transition-transform ${profileOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <p className="text-xs text-gray-500 uppercase tracking-wider">
                        Logged in as
                      </p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-2">
                      {!isAdmin && (
                        <Link
                          to="/orders"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-gray-700 hover:text-primary-600 transition-colors text-sm"
                        >
                          <FaClipboardList size={16} />
                          <span>My Orders</span>
                        </Link>
                      )}

                      {isAdmin && (
                        <>
                          <Link
                            to="/admin/products"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-gray-700 hover:text-primary-600 transition-colors text-sm"
                          >
                            <FaBox size={16} />
                            <span>Products</span>
                          </Link>
                          <Link
                            to="/admin/orders"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-gray-700 hover:text-primary-600 transition-colors text-sm"
                          >
                            <FaClipboardList size={16} />
                            <span>Orders</span>
                          </Link>
                        </>
                      )}
                    </div>

                    <div className="border-t border-gray-100 py-2">
                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 text-red-600 hover:text-red-700 transition-colors text-sm font-medium"
                      >
                        <FaSignOutAlt size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? (
            <FaTimes size={20} className="text-gray-700" />
          ) : (
            <FaBars size={20} className="text-gray-700" />
          )}
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-6 py-4 space-y-3">
              {user && !isAdmin && path !== "/" && (
                <Link
                  to="/"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <FaHome size={18} className="text-primary-600" />
                  <span className="font-medium">Home</span>
                </Link>
              )}

              {isAdmin && path !== "/admin" && (
                <Link
                  to="/admin"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <FaHome size={18} className="text-primary-600" />
                  <span className="font-medium">Home</span>
                </Link>
              )}

              {user && !isAdmin && (
                <Link
                  to="/cart"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <FaShoppingCart size={18} className="text-primary-600" />
                  <span className="font-medium">Cart</span>
                  {cartTotal > 0 && (
                    <span className="ml-auto bg-primary-500 text-white text-xs px-2.5 py-1 rounded-full font-bold">
                      {cartTotal}
                    </span>
                  )}
                </Link>
              )}

              {user && !isAdmin && (
                <Link
                  to="/orders"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <FaClipboardList size={18} className="text-primary-600" />
                  <span className="font-medium">Orders</span>
                </Link>
              )}

              {isAdmin && (
                <>
                  <Link
                    to="/admin/products"
                    className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <FaBox size={18} className="text-primary-600" />
                    <span className="font-medium">Products</span>
                  </Link>
                  <Link
                    to="/admin/orders"
                    className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <FaClipboardList size={18} className="text-primary-600" />
                    <span className="font-medium">Orders</span>
                  </Link>
                </>
              )}

              {!user && (
                <>
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                  >
                    <FaUser size={16} />
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="btn-primary w-full text-center"
                  >
                    Register
                  </Link>
                </>
              )}

              {user && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-red-50 text-red-600 font-medium transition-colors"
                >
                  <FaSignOutAlt size={16} />
                  Logout
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}