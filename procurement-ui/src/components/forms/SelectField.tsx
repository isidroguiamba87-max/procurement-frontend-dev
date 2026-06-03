interface Option { value: string | number; label: string }

interface Props {
  label?: string;
  value: string | number;
  onChange: (v: string) => void;
  options: Option[];
  className?: string;
}

export function SelectField({ label, value, onChange, options, className }: Props) {
  return (
    <div className={className}>
      {label && <label className="mb-1 block text-xs text-gray-600">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {options.map((o) => (
          <option key={String(o.value)} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

export default SelectField;
