import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../cart/CartContext";
import { useAuth } from "../auth/AuthContext";
import { motion } from "framer-motion";
import { FaShoppingCart, FaArrowRight } from "react-icons/fa";

export default function ProductCard({ product }: any) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const initials = product.name
    ?.split(" ")
    .map((w: string) => w[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const handleAddToCart = () => {
    if (!user) {
      toast.info("Login to continue");
      navigate("/login");
      return;
    }

    addToCart(product.id);
    toast.success("Added to cart");
  };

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
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
      className="group h-full"
    >
      <div className="card h-full overflow-hidden flex flex-col hover:shadow-xl transition-all duration-300">
        {/* Product Image/Avatar */}
        <div
          className={`relative h-40 bg-gradient-to-br ${randomColor} flex items-center justify-center overflow-hidden`}
        >
          <div className="text-4xl font-bold text-white drop-shadow-lg">
            {initials}
          </div>
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          {/* Product Name */}
          <Link
            to={`/products/${product.id}`}
            className="font-semibold text-lg text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2 hover:underline"
          >
            {product.name}
          </Link>

          {/* Price */}
          <div className="mt-2 mb-3">
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
              ₹{product.price?.toFixed(2) || "0.00"}
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 line-clamp-2 group-hover:line-clamp-3 flex-1 transition-all duration-300 mb-3">
            {product.description || "No description available"}
          </p>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-auto">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-2 btn-primary text-sm"
            >
              <FaShoppingCart size={14} />
              Add
            </motion.button>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to={`/products/${product.id}`}
                className="flex items-center justify-center gap-2 px-4 py-2.5 btn-secondary text-sm"
              >
                <FaArrowRight size={14} />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

//       setAdding(true);

//       await addToCart(product.id);

//       toast.success("Added to cart");

//     } finally {

//       setTimeout(() => setAdding(false), 400);

//     }
//   };

//   return (

//     <div className="group relative bg-white border rounded-xl shadow-sm hover:shadow-xl transition duration-300 overflow-hidden">

//       {/* Product Avatar */}
//       <div className="h-40 flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300 text-3xl font-bold text-gray-700">

//         {initials}

//       </div>


//       {/* Quick Add Overlay */}
//       <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">

//         <button
//           onClick={handleAddToCart}
//           className={`px-4 py-2 rounded-lg text-white font-medium shadow transition
//             ${adding
//               ? "bg-green-600 scale-110"
//               : "bg-black hover:bg-gray-800"}
//           `}
//         >
//           {adding ? "Added ✓" : "Quick Add"}
//         </button>

//       </div>


//       {/* Product Info */}
//       <div className="p-4">

//         <h3
//           className="font-semibold text-lg text-gray-800 truncate"
//           title={product.name}
//         >
//           {product.name}
//         </h3>


//         {/* Price */}
//         <div className="flex items-center gap-2 mt-2">

//           <span className="text-xl font-bold text-gray-900">
//             ₹{product.price}
//           </span>
//         </div>


//         {/* Hover Description */}
//         <p className="text-sm text-gray-500 mt-2 line-clamp-2 group-hover:line-clamp-none transition-all duration-300">

//           {product.description || "No description available"}

//         </p>

//       </div>

//     </div>

//   );
// }