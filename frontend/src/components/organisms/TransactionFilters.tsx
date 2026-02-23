import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../../context/ThemeContext';
import { spacing, radius, typography, getCardShadow, ColorPalette } from '../../theme';
import { formatDisplayDate } from '../../utils/dateFormatters';
import type { TransactionTypeFilter } from '../../hooks/useTransactionFilters';
import { Chip } from '../atoms/Chip';

export type TransactionFiltersProps = {
  typeFilter: TransactionTypeFilter;
  onTypeFilterChange: (value: TransactionTypeFilter) => void;
  dateFrom: string;
  dateTo: string;
  onOpenDatePicker: (mode: 'from' | 'to', currentValue: string) => void;
  datePickerMode: 'from' | 'to' | null;
  pickerDate: Date;
  onDateChange: (event: unknown, date?: Date) => void;
  onCloseDatePicker: () => void;
  onApplyPreset: (preset: '7' | '30' | 'month') => void;
  onClearDates: () => void;
};

export function TransactionFilters({
  typeFilter,
  onTypeFilterChange,
  dateFrom,
  dateTo,
  onOpenDatePicker,
  datePickerMode,
  pickerDate,
  onDateChange,
  onCloseDatePicker,
  onApplyPreset,
  onClearDates,
}: TransactionFiltersProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <>
      <View style={styles.filterRow}>
        <Chip label="Todos" onPress={() => onTypeFilterChange('')} active={!typeFilter} />
        <Chip
          label="Ingresos"
          onPress={() => onTypeFilterChange('credit')}
          active={typeFilter === 'credit'}
          variant="credit"
        />
        <Chip
          label="Egresos"
          onPress={() => onTypeFilterChange('debit')}
          active={typeFilter === 'debit'}
          variant="debit"
        />
      </View>

      <View style={styles.dateSection}>
        <Text style={styles.dateSectionTitle}>Rango de fechas</Text>
        <View style={styles.dateFields}>
          <TouchableOpacity
            style={styles.dateField}
            onPress={() => onOpenDatePicker('from', dateFrom)}
            activeOpacity={0.7}
          >
            <Text style={styles.dateFieldLabel}>Desde</Text>
            <Text style={styles.dateFieldValue}>{dateFrom ? formatDisplayDate(dateFrom) : 'Seleccionar'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dateField} onPress={() => onOpenDatePicker('to', dateTo)} activeOpacity={0.7}>
            <Text style={styles.dateFieldLabel}>Hasta</Text>
            <Text style={styles.dateFieldValue}>{dateTo ? formatDisplayDate(dateTo) : 'Seleccionar'}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.presetRow}>
          <TouchableOpacity style={styles.presetChip} onPress={() => onApplyPreset('7')}>
            <Text style={styles.presetChipText}>7 días</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.presetChip} onPress={() => onApplyPreset('30')}>
            <Text style={styles.presetChipText}>30 días</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.presetChip} onPress={() => onApplyPreset('month')}>
            <Text style={styles.presetChipText}>Este mes</Text>
          </TouchableOpacity>
          {(dateFrom || dateTo) && (
            <TouchableOpacity style={styles.presetChipClear} onPress={onClearDates}>
              <Text style={styles.presetChipClearText}>Limpiar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {datePickerMode && (
        <DateTimePicker
          value={pickerDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateChange}
          onTouchCancel={onCloseDatePicker}
          maximumDate={new Date()}
        />
      )}

      {Platform.OS === 'ios' && datePickerMode && (
        <View style={styles.iosPickerActions}>
          <TouchableOpacity onPress={onCloseDatePicker}>
            <Text style={styles.iosPickerDone}>Listo</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    filterRow: { flexDirection: 'row', marginBottom: spacing.md, gap: spacing.sm },
    dateSection: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      ...getCardShadow(colors.primary),
    },
    dateSectionTitle: { ...typography.label, color: colors.textSecondary, marginBottom: spacing.md },
    dateFields: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
    dateField: {
      flex: 1,
      padding: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    dateFieldLabel: { ...typography.caption, color: colors.textMuted, marginBottom: 2 },
    dateFieldValue: { ...typography.body, color: colors.text },
    presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    presetChip: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radius.full,
      backgroundColor: colors.background,
    },
    presetChipText: { ...typography.label, color: colors.primary },
    presetChipClear: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
    presetChipClearText: { ...typography.label, color: colors.danger },
    iosPickerActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    iosPickerDone: { ...typography.button, color: colors.primary },
  });
}
