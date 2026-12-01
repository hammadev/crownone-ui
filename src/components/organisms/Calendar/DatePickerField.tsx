import React, { useState } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import dayjs from "dayjs";
import { useTheme } from "../../../theme/ThemeContext";
import { useStrings } from "../../../theme/strings";
import StyledText from "../../atoms/StyledText";
import StyledIcon from "../../atoms/StyledIcon";
import FieldError from "../../atoms/FieldError";
import CalendarModal from "./CalendarModal";

export interface DatePickerFieldProps {
  /** Selected day, `YYYY-MM-DD`, or null/"" for none. */
  value?: string | null;
  /** Called with `YYYY-MM-DD`. */
  onChange: (date: string) => void;
  label?: string;
  /** Shown when there's no value. Default `strings.selectDate`. */
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  /** How the value is shown. Default `"DD MMM YYYY"`. */
  displayFormat?: string;
  disabled?: boolean;
  /** Error message under the field. */
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/** A field that opens a calendar. Values are `YYYY-MM-DD` strings. */
export default function DatePickerField({
  value,
  onChange,
  label,
  placeholder,
  minDate,
  maxDate,
  displayFormat = "DD MMM YYYY",
  disabled,
  error,
  containerStyle,
  testID,
}: DatePickerFieldProps) {
  const theme = useTheme();
  const strings = useStrings();
  const [open, setOpen] = useState(false);

  return (
    <View style={[styles.root, containerStyle]}>
      {label ? (
        <StyledText variant="bodySmallBold" style={styles.label}>
          {label}
        </StyledText>
      ) : null}
      <Pressable
        testID={testID ?? `date_${label ?? "field"}`}
        disabled={disabled}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        style={[
          styles.box,
          {
            borderColor: error ? theme.colors.danger : open ? theme.colors.primary : theme.colors.border,
            backgroundColor: theme.colors.backgroundSecondary,
          },
          disabled && styles.disabled,
        ]}
      >
        <StyledIcon name="calendar-month-outline" size={20} color={theme.colors.textMuted} />
        <StyledText variant="bodySmallRegular" textColor={value ? "text" : "placeholder"} style={styles.value}>
          {value ? dayjs(value).format(displayFormat) : placeholder ?? strings.selectDate}
        </StyledText>
        <StyledIcon name="menu-down" size={20} color={theme.colors.textMuted} />
      </Pressable>
      {error ? <FieldError message={error} /> : null}

      <CalendarModal
        visible={open}
        title={label}
        value={value}
        minDate={minDate}
        maxDate={maxDate}
        onClose={() => setOpen(false)}
        onSelect={(date) => {
          onChange(date);
          setOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: "100%" },
  label: { marginBottom: 6 },
  box: { flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 48 },
  value: { flex: 1 },
  disabled: { opacity: 0.5 },
});
