import { motion } from "framer-motion";

export default function LoaderSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="card h-full overflow-hidden"
    >
      {/* Image Skeleton */}
      <div className="h-40 bg-gradient-to-r from-gray-200 to-gray-100 animate-pulse" />

      {/* Content Area */}
      <div className="p-4 space-y-4">
        {/* Title Skeleton */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-4 bg-gray-100 rounded-lg animate-pulse w-3/4" />
        </div>

        {/* Price Skeleton */}
        <div className="h-6 bg-gray-200 rounded-lg animate-pulse w-1/2" />

        {/* Description Skeleton */}
        <div className="space-y-2">
          <div className="h-3 bg-gray-100 rounded-lg animate-pulse" />
          <div className="h-3 bg-gray-100 rounded-lg animate-pulse w-5/6" />
        </div>

        {/* Button Skeleton */}
        <div className="pt-2 space-y-2 flex gap-2">
          <div className="flex-1 h-10 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-10 w-12 bg-gray-200 rounded-lg animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
}