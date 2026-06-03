interface Props {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
  className?: string;
  type?: string;
  maxLength?: number;
}

export function TextField({ label, value, onChange, placeholder, error, className, type = 'text', maxLength }: Props) {
  return (
    <div className={className}>
      {label && <label className="mb-1 block text-xs text-gray-600">{label}</label>}
      <input
        type={type}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded border px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${error ? 'border-red-400' : 'border-gray-300'}`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default TextField;
