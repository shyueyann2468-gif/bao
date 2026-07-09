export function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
}: {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Decrease quantity"
        className="flex h-7 w-7 items-center justify-center rounded-full border border-brand text-brand active:scale-95"
      >
        −
      </button>
      <span className="w-4 text-center text-sm font-semibold">{quantity}</span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label="Increase quantity"
        className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white active:scale-95"
      >
        +
      </button>
    </div>
  );
}
