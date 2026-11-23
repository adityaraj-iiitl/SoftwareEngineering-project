import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqList({ items }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <div
            key={item.question}
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(open ? -1 : index)}
              className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 cursor-pointer"
              aria-expanded={open}
            >
              <span className="text-sm sm:text-base font-bold text-slate-900">
                {item.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 text-indigo-600 transition-transform ${open ? 'rotate-180' : ''}`}
              />
            </button>
            {open && (
              <p className="px-5 pb-5 text-sm text-slate-600 leading-relaxed">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
