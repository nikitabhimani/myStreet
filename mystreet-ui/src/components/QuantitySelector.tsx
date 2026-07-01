export default function QuantitySelector({
  quantity,
  setQuantity,
}: any) {
  return (
    <div className="qty">
      <button onClick={() => setQuantity(quantity - 1)}>
        -
      </button>

      <span>{quantity}</span>

      <button onClick={() => setQuantity(quantity + 1)}>
        +
      </button>
    </div>
  );
}