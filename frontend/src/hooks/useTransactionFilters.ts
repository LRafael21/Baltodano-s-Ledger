import { useState, useMemo, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import { toISODate } from '../utils/dateFormatters';

export type TransactionTypeFilter = 'credit' | 'debit' | '';

export type TransactionFilter = {
  type?: string;
  dateFrom?: string;
  dateTo?: string;
};

type Preset = '7' | '30' | 'month';

export function useTransactionFilters(options?: { onFilterChange?: () => void }) {
  const [typeFilter, setTypeFilter] = useState<TransactionTypeFilter>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [datePickerMode, setDatePickerMode] = useState<'from' | 'to' | null>(null);
  const [pickerDate, setPickerDate] = useState(() => new Date());
  const modeRef = useRef(datePickerMode);
  modeRef.current = datePickerMode;

  const filter = useMemo<TransactionFilter | undefined>(() => {
    const f: TransactionFilter = {};
    if (typeFilter) f.type = typeFilter;
    if (dateFrom.trim()) f.dateFrom = dateFrom.trim();
    if (dateTo.trim()) f.dateTo = dateTo.trim();
    return Object.keys(f).length ? f : undefined;
  }, [typeFilter, dateFrom, dateTo]);

  const handleTypeChange = useCallback(
    (value: TransactionTypeFilter) => {
      setTypeFilter(value);
      options?.onFilterChange?.();
    },
    [options],
  );

  const openDatePicker = useCallback((mode: 'from' | 'to', currentValue: string) => {
    setPickerDate(currentValue ? new Date(currentValue + 'T12:00:00') : new Date());
    setDatePickerMode(mode);
  }, []);

  const onDateChange = useCallback(
    (_: unknown, date?: Date) => {
      if (!date) return;
      const iso = toISODate(date);
      const mode = modeRef.current;
      if (mode === 'from') {
        setDateFrom(iso);
        setDateTo((prev) => (prev && iso > prev ? iso : prev));
      } else if (mode === 'to') {
        setDateTo(iso);
        setDateFrom((prev) => (prev && iso < prev ? iso : prev));
      }
      if (Platform.OS === 'android') setDatePickerMode(null);
      options?.onFilterChange?.();
    },
    [options],
  );

  const applyPreset = useCallback(
    (preset: Preset) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let from = new Date(today);
      const to = new Date(today);
      if (preset === '7') {
        from.setDate(from.getDate() - 6);
      } else if (preset === '30') {
        from.setDate(from.getDate() - 29);
      } else {
        from = new Date(today.getFullYear(), today.getMonth(), 1);
      }
      setDateFrom(toISODate(from));
      setDateTo(toISODate(to));
      options?.onFilterChange?.();
    },
    [options],
  );

  const clearDates = useCallback(() => {
    setDateFrom('');
    setDateTo('');
    options?.onFilterChange?.();
  }, [options]);

  const closeDatePicker = useCallback(() => setDatePickerMode(null), []);

  return {
    typeFilter,
    setTypeFilter: handleTypeChange,
    dateFrom,
    dateTo,
    datePickerMode,
    setDatePickerMode,
    pickerDate,
    setPickerDate,
    filter,
    openDatePicker,
    onDateChange,
    applyPreset,
    clearDates,
    closeDatePicker,
  };
}
