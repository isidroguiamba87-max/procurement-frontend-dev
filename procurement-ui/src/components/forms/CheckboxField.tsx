interface Props {
  label?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  className?: string;
}

export function CheckboxField({ label, checked, onChange, className }: Props) {
  return (
    <div className={className}>
      <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="rounded" />
        <span>{label}</span>
      </label>
    </div>
  );
}

export default CheckboxField;
