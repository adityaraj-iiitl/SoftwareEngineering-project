import React, { useId, useState } from 'react';
import Select from 'react-select';

const selectStyles = {
  control: (base, state) => ({
    ...base,
    backgroundColor: '#0b0c0d',
    borderColor: state.isFocused ? '#e87532' : 'rgba(245, 240, 232, 0.14)',
    borderRadius: '0.75rem',
    minHeight: '42px',
    boxShadow: state.isFocused ? '0 0 0 3px rgba(232, 117, 50, 0.2)' : 'none',
    color: '#f5f0e8',
    fontSize: '0.875rem',
    cursor: 'pointer',
    transition: 'border-color 150ms ease, box-shadow 150ms ease',
    '&:hover': {
      borderColor: state.isFocused ? '#e87532' : 'rgba(232, 117, 50, 0.5)',
    },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: '4px 10px',
    gap: '4px',
  }),
  input: (base) => ({
    ...base,
    color: '#f5f0e8',
    margin: 0,
    padding: 0,
  }),
  placeholder: (base) => ({
    ...base,
    color: '#8f8d87',
    fontSize: '0.84rem',
  }),
  singleValue: (base) => ({
    ...base,
    color: '#f5f0e8',
    fontWeight: 500,
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: 'rgba(232, 117, 50, 0.18)',
    border: '1px solid rgba(232, 117, 50, 0.42)',
    borderRadius: '0.5rem',
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: '#f5f0e8',
    fontSize: '0.75rem',
    fontWeight: 600,
    padding: '2px 6px',
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: '#f2a15c',
    borderRadius: '0 0.5rem 0.5rem 0',
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: '#e87532',
      color: '#070808',
    },
  }),
  indicatorSeparator: (base) => ({
    ...base,
    backgroundColor: 'rgba(245, 240, 232, 0.12)',
  }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: state.isFocused ? '#f2a15c' : '#a5a39c',
    padding: '6px 8px',
    '&:hover': {
      color: '#f2a15c',
    },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: '#a5a39c',
    padding: '6px',
    cursor: 'pointer',
    '&:hover': {
      color: '#f2a19a',
    },
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 90,
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: '#141719',
    border: '1px solid rgba(232, 117, 50, 0.35)',
    borderRadius: '0.875rem',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.72)',
    overflow: 'hidden',
    marginTop: '6px',
    zIndex: 90,
  }),
  menuList: (base) => ({
    ...base,
    padding: '6px',
    maxHeight: '240px',
    backgroundColor: '#141719',
  }),
  option: (base, state) => ({
    ...base,
    borderRadius: '0.5rem',
    marginBottom: '2px',
    padding: '9px 12px',
    fontSize: '0.85rem',
    fontWeight: state.isSelected ? 700 : 500,
    cursor: state.isDisabled ? 'not-allowed' : 'pointer',
    backgroundColor: state.isSelected
      ? '#e87532'
      : state.isFocused
      ? 'rgba(232, 117, 50, 0.22)'
      : 'transparent',
    color: state.isDisabled
      ? '#6e6d68'
      : state.isSelected
      ? '#070808'
      : state.isFocused
      ? '#f5f0e8'
      : '#e7e2d8',
    '&:active': {
      backgroundColor: '#e87532',
      color: '#070808',
    },
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: '#a5a39c',
    fontSize: '0.82rem',
    padding: '10px 12px',
  }),
};

export default function SelectField({
  label,
  options,
  isMulti = false,
  value,
  onChange,
  placeholder = '',
  allowOther = false,
}) {
  const selectId = useId();
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState('');
  const [pendingSelection, setPendingSelection] = useState([]);

  const baseOptions = allowOther
    ? options.filter((o) => o !== 'Other')
    : options;

  const transformed = baseOptions.map((o) => ({ value: o, label: o }));
  const fullOptions = allowOther
    ? [...transformed, { value: '__other__', label: 'Other (Specify custom)...' }]
    : transformed;

  const handleChange = (selected) => {
    const otherSelected = isMulti
      ? selected?.some((option) => option.value === '__other__')
      : selected?.value === '__other__';

    if (allowOther && otherSelected) {
      if (isMulti) {
        const filtered = (selected || [])
          .filter((option) => option.value !== '__other__')
          .map((option) => option.value);
        setPendingSelection(filtered);
        onChange(filtered);
      }
      setCustomText('');
      setShowCustomInput(true);
      return;
    }

    if (isMulti) {
      onChange(selected ? selected.map((s) => s.value) : []);
    } else {
      onChange(selected ? selected.value : '');
    }
  };

  const applyCustomValue = () => {
    const trimmed = customText.trim();
    if (!trimmed) return;
    if (isMulti) {
      const baseList = pendingSelection.length ? pendingSelection : (value || []);
      const next = baseList.includes(trimmed) ? baseList : [...baseList, trimmed];
      onChange(next);
      setPendingSelection([]);
    } else {
      onChange(trimmed);
    }
    setCustomText('');
    setShowCustomInput(false);
  };

  const selectedValue = isMulti
    ? (value || []).map((v) => ({ value: v, label: v }))
    : value
    ? { value, label: value }
    : null;

  return (
    <div className="mb-2">
      <label htmlFor={selectId} className="mb-1.5 block text-xs font-bold text-[#c7c2b8]">
        {label}
      </label>
      <Select
        inputId={selectId}
        isSearchable
        isClearable
        isMulti={isMulti}
        placeholder={placeholder}
        options={fullOptions}
        value={selectedValue}
        onChange={handleChange}
        styles={selectStyles}
        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
        menuPosition="fixed"
      />
      {showCustomInput && (
        <div className="mt-2 flex items-center gap-2">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyCustomValue();
              } else if (e.key === 'Escape') {
                setShowCustomInput(false);
              }
            }}
            placeholder={`Enter custom ${label.toLowerCase()}`}
            autoFocus
            className="min-w-0 flex-1 rounded-xl border border-[#e87532]/50 bg-[#0b0c0d] px-3 py-2 text-xs text-[#f5f0e8] outline-none"
          />
          <button
            type="button"
            onClick={applyCustomValue}
            className="rounded-xl bg-[#e87532] px-3 py-2 text-xs font-bold text-[#070808] hover:bg-[#f2a15c] cursor-pointer"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => {
              setShowCustomInput(false);
              setCustomText('');
            }}
            className="rounded-xl border border-white/15 px-2.5 py-2 text-xs text-[#c7c2b8] hover:bg-white/5 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
