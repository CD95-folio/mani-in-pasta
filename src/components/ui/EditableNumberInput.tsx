/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { currentLocale, nf } from '../../i18n/format';

interface Props {
  value: number;
  min: number;
  max: number;
  decimals?: number;
  onCommit: (next: number) => void;
  ariaLabel: string;
  className?: string;
  /** Render as styled clickable text matching site typography; switches inline to input on click. */
  clickToEdit?: boolean;
  displayClassName?: string;
  /** Size the active input cleanly to the draft character count so it never pushes card borders. */
  autoWidth?: boolean;
  minCh?: number;
  /** Mount directly in editing mode (auto-focus and select all) and notify when done. */
  autoFocus?: boolean;
  onFinish?: () => void;
}

function formatEditValue(value: number, decimals: number): string {
  const rounded =
    decimals === 0 ? Math.round(value) : Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  const decSep = currentLocale().numberLocale === 'it-IT' ? ',' : '.';
  return decimals === 0 ? String(rounded) : String(rounded).replace('.', decSep);
}

function parseLocaleNumber(raw: string): number {
  const cleaned = raw.replace(/\s+/g, '').trim();
  if (!cleaned || cleaned === '-' || cleaned === '.' || cleaned === ',') return NaN;

  const hasDot = cleaned.includes('.');
  const hasComma = cleaned.includes(',');
  let normalized = cleaned;

  if (hasDot && hasComma) {
    const lastDot = cleaned.lastIndexOf('.');
    const lastComma = cleaned.lastIndexOf(',');
    if (lastComma > lastDot) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = cleaned.replace(/,/g, '');
    }
  } else if (hasComma) {
    normalized = cleaned.replace(',', '.');
  }

  const n = Number(normalized);
  return Number.isFinite(n) ? n : NaN;
}

/**
 * Campo numerico con editing fluido: accetta sia virgola che punto decimale,
 * permette la cancellazione durante la digitazione e valida/arrotonda su blur o Invio.
 * Con clickToEdit mostra il numero nello stile originale del sito e apre la digitazione solo al clic.
 */
export const EditableNumberInput: React.FC<Props> = ({
  value,
  min,
  max,
  decimals = 1,
  onCommit,
  ariaLabel,
  className = '',
  clickToEdit = false,
  displayClassName,
  autoWidth = false,
  minCh = 2,
  autoFocus = false,
  onFinish,
}) => {
  const [editing, setEditing] = useState(!clickToEdit || autoFocus);
  const [focused, setFocused] = useState(autoFocus);
  const [draft, setDraft] = useState(() => formatEditValue(value, decimals));
  const inputRef = useRef<HTMLInputElement>(null);
  const initialValueRef = useRef<number>(value);
  const cancellingRef = useRef(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatEditValue(value, decimals));
    }
  }, [value, decimals, focused]);

  useEffect(() => {
    if (editing && (clickToEdit || autoFocus) && inputRef.current) {
      initialValueRef.current = value;
      setDraft(formatEditValue(value, decimals));
      setFocused(true);
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing, clickToEdit, autoFocus]);

  const roundValue = (num: number): number => {
    if (decimals === 0) return Math.round(num);
    const factor = Math.pow(10, decimals);
    return Math.round(num * factor) / factor;
  };

  const clampAndRound = (num: number): number => {
    return roundValue(Math.max(min, Math.min(max, num)));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextRaw = e.target.value;
    setDraft(nextRaw);

    if (nextRaw.endsWith('.') || nextRaw.endsWith(',')) return;
    const parsed = parseLocaleNumber(nextRaw);
    if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
      onCommit(roundValue(parsed));
    }
  };

  const commitDraft = () => {
    const parsed = parseLocaleNumber(draft);
    const committed = Number.isFinite(parsed) ? clampAndRound(parsed) : clampAndRound(value);
    onCommit(committed);
    setDraft(formatEditValue(committed, decimals));
  };

  const handleBlur = () => {
    setFocused(false);
    if (cancellingRef.current) {
      cancellingRef.current = false;
      if (clickToEdit) setEditing(false);
      onFinish?.();
      return;
    }
    commitDraft();
    if (clickToEdit) setEditing(false);
    onFinish?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancellingRef.current = true;
      const reverted = initialValueRef.current;
      onCommit(reverted);
      setDraft(formatEditValue(reverted, decimals));
      e.currentTarget.blur();
    }
  };

  const handleFocus = () => {
    initialValueRef.current = value;
    setFocused(true);
    setDraft(formatEditValue(value, decimals));
  };

  if (clickToEdit && !editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={ariaLabel}
        className={displayClassName ?? className}
      >
        {nf(value)}
      </button>
    );
  }

  const chWidth = autoWidth ? `${Math.max(minCh, (focused ? draft : nf(value)).length + 0.6)}ch` : undefined;

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode={decimals === 0 ? 'numeric' : 'decimal'}
      value={focused ? draft : nf(value)}
      onFocus={handleFocus}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      aria-label={ariaLabel}
      style={chWidth ? { width: chWidth } : undefined}
      className={className}
    />
  );
};
