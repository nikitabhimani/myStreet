import { motion, AnimatePresence } from "framer-motion";
import { FaCreditCard, FaLock, FaTimes, FaSpinner } from "react-icons/fa";
import { useState } from "react";

type MockPaymentProps = {
  amount: number;
  open: boolean;
  onSuccess: (paymentData: { transactionId: string; amount: number }) => Promise<void> | void;
  onFailure: () => void;
  onClose: () => void;
};

export default function MockPayment({
  amount,
  open,
  onSuccess,
  onFailure,
  onClose,
}: MockPaymentProps) {
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      await onSuccess({
        transactionId: `MOCK_${Date.now()}`,
        amount,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (loading) return;

    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      onFailure();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-br from-white via-slate-50 to-cyan-50 shadow-2xl"
          >
            <div className="relative bg-gradient-to-r from-primary-600 via-blue-600 to-cyan-500 px-6 py-6 text-white">
              <button
                onClick={onClose}
                disabled={loading}
                className="absolute right-4 top-4 rounded-full bg-white/15 p-2 transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close payment popup"
              >
                <FaTimes />
              </button>

              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <FaCreditCard className="text-2xl" />
              </div>

              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-100">
                Mock Payment
              </p>
              <h2 className="mt-2 text-3xl font-bold">Complete Payment</h2>
              <p className="mt-2 text-sm text-blue-50">
                This is a demo payment gateway for checkout testing.
              </p>
            </div>

            <div className="space-y-6 p-6">
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm">
                <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
                  <span>Payable Amount</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                    <FaLock className="text-xs" />
                    Secure Demo
                  </span>
                </div>
                <p className="text-4xl font-bold text-slate-900">
                  Rs {amount.toFixed(2)}
                </p>
              </div>

              <div className="rounded-2xl border border-dashed border-cyan-200 bg-cyan-50/70 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-800">Test flow</p>
                <p className="mt-1">
                  Choose <span className="font-semibold">Pay Now</span> to place
                  the order, or <span className="font-semibold">Cancel</span> to
                  simulate a failed payment.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  disabled={loading}
                  className="flex-1 rounded-2xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Please wait..." : "Cancel"}
                </button>
                <button
                  onClick={handlePay}
                  disabled={loading}
                  className="flex-1 rounded-2xl bg-gradient-to-r from-primary-600 via-blue-600 to-cyan-500 px-4 py-3 font-semibold text-white shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <span className="inline-flex items-center gap-2">
                      <FaSpinner className="animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    "Pay Now"
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
