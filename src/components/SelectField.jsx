import React from 'react';
import Select from 'react-select';

export default function SelectField({
  label,
  options,
  isMulti = false,
  value,
  onChange,
  placeholder = '',
  allowOther = false,
}) {
  const transformed = options.map(o => ({ value: o, label: o }));

  const handleChange = selected => {
    // If "Other" selected, prompt for custom value
    if (allowOther && selected?.some(s => s.value === '__other__')) {
      const other = prompt('Enter custom value');
      if (other) {
        const newOption = { value: other, label: other };
        if (isMulti) {
          const filtered = selected.filter(s => s.value !== '__other__');
          onChange([...filtered.map(s => s.value), other]);
        } else {
          onChange(other);
        }
        return;
      }
    }
    if (isMulti) {
      onChange(selected ? selected.map(s => s.value) : []);
    } else {
      onChange(selected ? selected.value : '');
    }
  };

  const selectedValue = isMulti
    ? (value || []).map(v => ({ value: v, label: v }))
    : value
    ? { value, label: value }
    : null;

  const fullOptions = allowOther ? [...transformed, { value: '__other__', label: 'Other...' }] : transformed;

  return (
    <label className="block mb-2">
      <span className="mb-1 block text-xs font-bold text-slate-600">{label}</span>
      <Select
        isSearchable
        isClearable
        isMulti={isMulti}
        placeholder={placeholder}
        options={fullOptions}
        value={selectedValue}
        onChange={handleChange}
        classNames={{ control: () => 'w-full rounded-xl border border-slate-200' }}
      />
    </label>
  );
}
