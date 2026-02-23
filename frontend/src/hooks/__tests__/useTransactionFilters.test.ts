import { renderHook, act } from '@testing-library/react-native';
import { useTransactionFilters } from '../useTransactionFilters';

describe('useTransactionFilters', () => {
  it('retorna valores iniciales', () => {
    const { result } = renderHook(() => useTransactionFilters());
    expect(result.current.typeFilter).toBe('');
    expect(result.current.dateFrom).toBe('');
    expect(result.current.dateTo).toBe('');
    expect(result.current.filter).toBeUndefined();
  });

  it('setTypeFilter actualiza typeFilter y filter', () => {
    const { result } = renderHook(() => useTransactionFilters());
    act(() => {
      result.current.setTypeFilter('credit');
    });
    expect(result.current.typeFilter).toBe('credit');
    expect(result.current.filter).toEqual({ type: 'credit' });
  });

  it('applyPreset 7 días establece dateFrom y dateTo', () => {
    const { result } = renderHook(() => useTransactionFilters());
    act(() => {
      result.current.applyPreset('7');
    });
    expect(result.current.dateFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(result.current.dateTo).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(result.current.filter?.dateFrom).toBeDefined();
    expect(result.current.filter?.dateTo).toBeDefined();
  });

  it('clearDates limpia las fechas', () => {
    const { result } = renderHook(() => useTransactionFilters());
    act(() => {
      result.current.applyPreset('7');
    });
    expect(result.current.dateFrom).toBeTruthy();
    act(() => {
      result.current.clearDates();
    });
    expect(result.current.dateFrom).toBe('');
    expect(result.current.dateTo).toBe('');
    expect(result.current.filter).toBeUndefined();
  });

  it('llama onFilterChange cuando se pasa', () => {
    const onFilterChange = jest.fn();
    const { result } = renderHook(() => useTransactionFilters({ onFilterChange }));
    act(() => {
      result.current.setTypeFilter('debit');
    });
    expect(onFilterChange).toHaveBeenCalled();
  });
});
