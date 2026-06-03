interface Props {
  label?: string;
  value: number | string;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
}

export function NumberField({ label, value, onChange, min, max, step = 1, className }: Props) {
  return (
    <div className={className}>
      {label && <label className="mb-1 block text-xs text-gray-600">{label}</label>}
      <input
        type="number"
        value={value as any}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

export default NumberField;
