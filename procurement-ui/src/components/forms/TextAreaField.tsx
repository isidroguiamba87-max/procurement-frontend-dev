interface Props {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  className?: string;
}

export function TextAreaField({ label, value, onChange, rows = 3, placeholder, className }: Props) {
  return (
    <div className={className}>
      {label && <label className="mb-1 block text-xs text-gray-600">{label}</label>}
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

export default TextAreaField;
