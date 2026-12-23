import React from "react";
import { ChevronDown } from "lucide-react";

/**
 * FormField Molecule Component
 * Combines label, input/select control, and optional status badge.
 * Props:
 * - label: Form field title
 * - statusBadge: Optional React node (e.g. Badge "Tersedia")
 * - type: "text" | "select" | "custom"
 * - value, onChange, placeholder, options
 * - children: for custom slotted inputs
 */
export default function FormField({
  label,
  statusBadge,
  type = "text",
  value,
  onChange,
  onBlur,
  placeholder,
  options = [],
  error,
  maxLength,
  children,
  className = "",
  id,
}) {
  const errorId = error && id ? `${id}-error` : undefined;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-sm font-bold text-gray-900 select-none"
        >
          {label}
        </label>
      </div>

      {children ? (
        children
      ) : type === "select" ? (
        <div className="relative">
          <select
            id={id}
            value={value}
            onChange={onChange}
            className="w-full appearance-none bg-white border border-gray-200 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-gray-800 pr-10 focus:outline-none focus:ring-2 focus:ring-[#D89201]/50 focus:border-[#D89201] transition-all cursor-pointer shadow-xs"
          >
            {options.map((opt) => (
              <option key={opt.value || opt} value={opt.value || opt}>
                {opt.label || opt}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-500">
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>
      ) : (
        <div
          className={`relative flex items-center bg-white border rounded-xl px-4 py-2.5 shadow-xs focus-within:ring-2 transition-all ${
            error
              ? "border-red-400 focus-within:ring-red-500/30 focus-within:border-red-500"
              : "border-gray-200 focus-within:ring-[#D89201]/50 focus-within:border-[#D89201]"
          }`}
        >
          <input
            id={id}
            type="text"
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            maxLength={maxLength}
            placeholder={placeholder}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={errorId}
            className="w-full bg-transparent text-xs sm:text-sm font-semibold text-gray-900 focus:outline-none placeholder:text-gray-400 pr-2"
          />
          {statusBadge && <div className="shrink-0">{statusBadge}</div>}
        </div>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

