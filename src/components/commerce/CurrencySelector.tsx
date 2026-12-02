"use client";

import { useCurrency } from "@/context/CurrencyContext";
import type { CurrencyCode } from "@/lib/currency";

export function CurrencySelector() {
  const { currency, currencies, setCurrencyCode } = useCurrency();

  return (
    <label className="inline-flex items-center gap-1">
      <span className="sr-only">통화 선택</span>
      <select
        value={currency.code}
        onChange={(e) => setCurrencyCode(e.target.value as CurrencyCode)}
        className="max-w-[7.5rem] truncate rounded-[6px] border border-[rgba(244,241,234,0.2)] bg-[#0a0a0a] px-2 py-1 text-[11px] uppercase tracking-widest text-[#f4f1ea] outline-none"
        aria-label="통화"
      >
        {currencies.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} {c.symbol}
          </option>
        ))}
      </select>
    </label>
  );
}
