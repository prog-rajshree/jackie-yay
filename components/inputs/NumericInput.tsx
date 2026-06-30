"use client";

interface NumericInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
  unit?: string;
}

export function NumericInput({
  value,
  onChange,
  placeholder = "Enter a number",
  unit,
}: NumericInputProps) {
  return (
    <div className="relative">
      <input
        type="number"
        inputMode="numeric"
        value={value ?? ""}
        onChange={(e) => {
          const raw = e.target.value;
          onChange(raw === "" ? null : Number(raw));
        }}
        placeholder={placeholder}
        className="h-16 w-full rounded-2xl border-2 border-denim-100 bg-white px-5 text-lg font-semibold text-denim-900 outline-none transition-colors placeholder:font-normal placeholder:text-denim-300 focus:border-denim-500"
      />
      {unit && (
        <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-base font-medium text-denim-400">
          {unit}
        </span>
      )}
    </div>
  );
}
