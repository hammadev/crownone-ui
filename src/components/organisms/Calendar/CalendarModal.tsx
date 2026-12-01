import React, { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { Calendar, type DateData } from "react-native-calendars";
import dayjs from "dayjs";
import { useTheme } from "../../../theme/ThemeContext";
import { useStrings } from "../../../theme/strings";
import StyledText from "../../atoms/StyledText";
import StyledIcon from "../../atoms/StyledIcon";

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FMT = "YYYY-MM-DD";

export interface CalendarModalProps {
  visible: boolean;
  onClose: () => void;
  /** Called with the picked day as `YYYY-MM-DD`. The modal doesn't close itself. */
  onSelect: (date: string) => void;
  /** Selected day, `YYYY-MM-DD`. */
  value?: string | null;
  /** Earliest / latest selectable day, `YYYY-MM-DD`. */
  minDate?: string;
  maxDate?: string;
  title?: string;
  testID?: string;
}

/**
 * Month calendar in a centered modal. Tap the month title to jump by month and year.
 * Used by DatePickerField and DateRangeField; use it directly for a custom trigger.
 */
export default function CalendarModal({ visible, onClose, onSelect, value, minDate, maxDate, title, testID }: CalendarModalProps) {
  const theme = useTheme();
  const strings = useStrings();
  const initial = value || maxDate || dayjs().format(FMT);
  const [displayMonth, setDisplayMonth] = useState(initial);
  const [pickerYear, setPickerYear] = useState(dayjs(initial).year());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [calendarKey, setCalendarKey] = useState(0);

  // Reopen on the selected month.
  useEffect(() => {
    if (!visible) return;
    const start = value || maxDate || dayjs().format(FMT);
    setDisplayMonth(start);
    setPickerYear(dayjs(start).year());
    setShowMonthPicker(false);
    setCalendarKey((k) => k + 1);
  }, [visible, value, maxDate]);

  const minYear = minDate ? dayjs(minDate).year() : -Infinity;
  const maxYear = maxDate ? dayjs(maxDate).year() : Infinity;
  const monthKey = (d: string) => dayjs(d).format("YYYY-MM");

  const jumpTo = (year: number, monthIndex: number) => {
    const date = dayjs().year(year).month(monthIndex).date(1).format(FMT);
    setDisplayMonth(date);
    setCalendarKey((k) => k + 1);
    setShowMonthPicker(false);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} testID={testID}>
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.header}>
            <StyledText variant="bodySmallBold">{title ?? strings.selectDate}</StyledText>
            <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={strings.close}>
              <StyledIcon name="close" size={22} />
            </Pressable>
          </View>

          {showMonthPicker ? (
            <View style={styles.monthPicker}>
              <View style={styles.yearRow}>
                <Pressable onPress={() => setPickerYear((y) => y - 1)} disabled={pickerYear <= minYear} hitSlop={8}>
                  <StyledIcon name="chevron-left" size={22} color={pickerYear <= minYear ? theme.colors.textMuted : theme.colors.text} />
                </Pressable>
                <StyledText variant="bodySmallBold">{pickerYear}</StyledText>
                <Pressable onPress={() => setPickerYear((y) => y + 1)} disabled={pickerYear >= maxYear} hitSlop={8}>
                  <StyledIcon name="chevron-right" size={22} color={pickerYear >= maxYear ? theme.colors.textMuted : theme.colors.text} />
                </Pressable>
              </View>
              <View style={styles.monthGrid}>
                {MONTHS_SHORT.map((label, i) => {
                  const key = `${pickerYear}-${String(i + 1).padStart(2, "0")}`;
                  const disabled = (!!minDate && key < monthKey(minDate)) || (!!maxDate && key > monthKey(maxDate));
                  const selected = monthKey(displayMonth) === key;
                  return (
                    <Pressable
                      key={label}
                      disabled={disabled}
                      onPress={() => jumpTo(pickerYear, i)}
                      style={[
                        styles.monthChip,
                        { borderColor: theme.colors.border },
                        selected && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
                        disabled && styles.disabled,
                      ]}
                    >
                      <StyledText variant="bodySmallRegular" textColor={selected ? "textInverse" : "text"}>
                        {label}
                      </StyledText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : (
            <Calendar
              key={calendarKey}
              current={displayMonth}
              minDate={minDate}
              maxDate={maxDate}
              disableArrowLeft={!!minDate && monthKey(displayMonth) <= monthKey(minDate)}
              disableArrowRight={!!maxDate && monthKey(displayMonth) >= monthKey(maxDate)}
              onMonthChange={(m: DateData) => {
                setDisplayMonth(m.dateString);
                setPickerYear(dayjs(m.dateString).year());
              }}
              onDayPress={(d: DateData) => onSelect(d.dateString)}
              renderHeader={(date?: { getFullYear(): number; getMonth(): number }) => {
                const year = date?.getFullYear() ?? dayjs(displayMonth).year();
                const month = date?.getMonth() ?? dayjs(displayMonth).month();
                return (
                  <Pressable
                    style={styles.monthTitle}
                    onPress={() => {
                      setPickerYear(year);
                      setShowMonthPicker(true);
                    }}
                  >
                    <StyledText variant="bodySmallBold">{dayjs().year(year).month(month).format("MMMM YYYY")}</StyledText>
                    <StyledIcon name="menu-down" size={20} />
                  </Pressable>
                );
              }}
              markedDates={
                value
                  ? { [value]: { selected: true, selectedColor: theme.colors.primary, selectedTextColor: theme.colors.textInverse } }
                  : undefined
              }
              theme={{
                backgroundColor: theme.colors.surface,
                calendarBackground: theme.colors.surface,
                textSectionTitleColor: theme.colors.textMuted,
                selectedDayBackgroundColor: theme.colors.primary,
                selectedDayTextColor: theme.colors.textInverse,
                todayTextColor: theme.colors.primary,
                dayTextColor: theme.colors.text,
                textDisabledColor: theme.colors.textMuted,
                arrowColor: theme.colors.primary,
                monthTextColor: theme.colors.text,
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", padding: 16 },
  card: { borderRadius: 18, paddingVertical: 12, paddingHorizontal: 8, width: "100%", maxWidth: 420, alignSelf: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 8, paddingBottom: 8 },
  monthTitle: { flexDirection: "row", alignItems: "center", gap: 2 },
  monthPicker: { paddingHorizontal: 8, paddingBottom: 8, gap: 12 },
  yearRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 8 },
  monthGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "space-between" },
  monthChip: { width: "30%", paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: "center" },
  disabled: { opacity: 0.35 },
});
