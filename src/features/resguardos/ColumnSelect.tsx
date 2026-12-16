"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import styles from "@/features/resguardos/ColumnSelect.module.css";

export interface ColumnSelectOption {
  value: string;
  label: string;
}

interface ColumnSelectProps {
  param: string;
  ariaLabel: string;
  options: ColumnSelectOption[];
  /** Valor que representa “sin filtro” y se omite de la URL. */
  emptyValue?: string;
}

export default function ColumnSelect({
  param,
  ariaLabel,
  options,
  emptyValue = "",
}: ColumnSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const value = searchParams.get(param) ?? emptyValue;

  function onChange(nextValue: string) {
    const next = new URLSearchParams(searchParams.toString());

    if (!nextValue || nextValue === emptyValue) {
      next.delete(param);
    } else {
      next.set(param, nextValue);
    }

    next.delete("page");

    const query = next.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  return (
    <label className={styles.wrap}>
      <span className={styles.srOnly}>{ariaLabel}</span>
      <select
        className={styles.select}
        value={value}
        aria-label={ariaLabel}
        disabled={isPending}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value || "empty"} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
