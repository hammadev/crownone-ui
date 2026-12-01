import React, { useState } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import dayjs from "dayjs";
import { useTheme } from "../../../theme/ThemeContext";
import { useStrings } from "../../../theme/strings";
import StyledText from "../../atoms/StyledText";
import StyledChip from "../../atoms/StyledChip";
import StyledCard from "../../atoms/StyledCard";
import CalendarModal from "./CalendarModal";

const FMT = "YYYY-MM-DD";

export interface QuickRange {
  /** Your id for the range, e.g. "30d" or "2026-11". */
  key: string;
  /** Translated chip label, e.g. "30 days". */
  label: string;
}

export interface DateRangeFieldProps {
  /** `YYYY-MM-DD` */
  startDate: string;
  /** `YYYY-MM-DD` */
  endDate: string;
  onChangeStart: (date: string) => void;
  onChangeEnd: (date: string) => void;
  /** Selectable bounds, `YYYY-MM-DD`. Default: one year ago → today. */
  minDate?: string;
  maxDate?: string;
  /** Card title. Default `strings.dateRange`; pass null to hide it. */
  title?: string | null;
  /** Chips under the fields (e.g. 7 / 30 / 90 days). Resolve them with `quickRangeDates`. */
  quickRanges?: QuickRange[];
  selectedQuickRange?: string;
  onSelectQuickRange?: (key: string) => void;
  /** How dates are shown. Default `"DD MMM YYYY"`. */
  displayFormat?: string;
  style?: StyleProp<ViewStyle>;
}

/** Start and end date fields in a card, each opening a calendar, with optional quick-range chips. */
export default function DateRangeField({
  startDate,
  endDate,
  onChangeStart,
  onChangeEnd,
  minDate,
  maxDate,
  title,
  quickRanges,
  selectedQuickRange,
  onSelectQuickRange,
  displayFormat = "DD MMM YYYY",
  style,
}: DateRangeFieldProps) {
  const theme = useTheme();
  const strings = useStrings();
  const [active, setActive] = useState<"start" | "end" | null>(null);
  const rangeMin = minDate ?? dayjs().subtract(1, "year").format(FMT);
  const rangeMax = maxDate ?? dayjs().format(FMT);

  const field = (which: "start" | "end") => {
    const date = which === "start" ? startDate : endDate;
    return (
      <Pressable
        testID={`date_range_${which}`}
        accessibilityRole="button"
        onPress={() => setActive(which)}
        style={[
          styles.box,
          {
            borderColor: active === which ? theme.colors.primary : theme.colors.border,
            backgroundColor: theme.colors.backgroundSecondary,
          },
        ]}
      >
        <StyledText variant="bodyXXSmallRegular" textColor="textMuted">
          {which === "start" ? strings.startDate : strings.endDate}
        </StyledText>
        <StyledText variant="bodySmallBold">{dayjs(date).format(displayFormat)}</StyledText>
      </Pressable>
    );
  };

  return (
    <StyledCard isPressable={false} style={[styles.card, style]}>
      {title !== null ? <StyledText variant="bodySmallBold">{title ?? strings.dateRange}</StyledText> : null}

      <View style={styles.row}>
        {field("start")}
        <StyledText variant="bodySmallRegular" textColor="textMuted">
          –
        </StyledText>
        {field("end")}
      </View>

      {quickRanges?.length ? (
        <View style={styles.chips}>
          {quickRanges.map((r) => (
            <StyledChip
              key={r.key}
              label={r.label}
              size="sm"
              selected={selectedQuickRange === r.key}
              onPress={() => onSelectQuickRange?.(r.key)}
            />
          ))}
        </View>
      ) : null}

      <CalendarModal
        visible={active !== null}
        title={active === "start" ? strings.startDate : strings.endDate}
        value={active === "start" ? startDate : endDate}
        // Start can't go past the end date, and end can't go before the start date.
        minDate={active === "end" ? startDate : rangeMin}
        maxDate={active === "start" ? endDate : rangeMax}
        onClose={() => setActive(null)}
        onSelect={(date) => {
          if (active === "start") onChangeStart(date);
          else onChangeEnd(date);
          setActive(null);
        }}
      />
    </StyledCard>
  );
}

/**
 * Dates for a quick range ending today (or `end`), as `YYYY-MM-DD`.
 * `quickRangeDates(30)` → last 30 days including today.
 */
export function quickRangeDates(days: number, end: string = dayjs().format(FMT)): { startDate: string; endDate: string } {
  return { startDate: dayjs(end).subtract(days - 1, "day").format(FMT), endDate: end };
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  box: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, gap: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
