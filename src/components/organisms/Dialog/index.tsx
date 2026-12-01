import React from "react";
import { Modal, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../../theme/ThemeContext";
import { useStrings } from "../../../theme/strings";
import StyledText from "../../atoms/StyledText";
import StyledIcon from "../../atoms/StyledIcon";
import StyledButton, { type StyledButtonVariant } from "../../atoms/StyledButton";

export type DialogVariant = "error" | "success" | "warning" | "info";

export interface DialogProps {
  visible: boolean;
  /** Icon, colors and default title. Default `"error"`. */
  variant?: DialogVariant;
  /** Heading. Defaults to the variant's title from `strings` (e.g. "Error"). */
  title?: string;
  message: string;
  /** Main button label. Default `strings.close`. */
  buttonText?: string;
  /** Main button and Android back button. */
  onClose?: () => void;
  /** Adds a second (outline) button on the left, e.g. "Cancel" for confirmations. */
  secondaryButtonText?: string;
  onSecondary?: () => void;
  /** Back button and backdrop don't close it. */
  sticky?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

const ICONS: Record<DialogVariant, string> = {
  success: "check-circle",
  error: "close-circle",
  info: "information",
  warning: "alert-circle",
};

const BUTTON_VARIANT: Record<DialogVariant, StyledButtonVariant> = {
  success: "success",
  error: "danger",
  info: "info",
  warning: "primary",
};

/**
 * Bottom message dialog with a variant icon, a title, a message and one or two buttons.
 * Controlled: render it yourself, or use `DialogProvider` + `useDialog()`.
 */
export default function Dialog({
  visible,
  variant = "error",
  title,
  message,
  buttonText,
  onClose,
  secondaryButtonText,
  onSecondary,
  sticky = false,
  containerStyle,
  testID,
}: DialogProps) {
  const theme = useTheme();
  const strings = useStrings();
  const insets = useSafeAreaInsets();

  const defaultTitle = {
    error: strings.errorTitle,
    success: strings.successTitle,
    warning: strings.warningTitle,
    info: strings.infoTitle,
  }[variant];
  const color = {
    error: theme.colors.danger,
    success: theme.colors.success,
    warning: theme.colors.warning,
    info: theme.colors.info,
  }[variant];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={sticky ? undefined : onClose} testID={testID}>
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.colors.surface, paddingBottom: Math.max(insets.bottom, theme.spacing.lg) },
            containerStyle,
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: theme.colors.surface }]}>
            <StyledIcon name={ICONS[variant]} size={52} color={color} />
          </View>

          <StyledText variant="heading6Bold" style={styles.center}>
            {title?.trim() || defaultTitle}
          </StyledText>
          <StyledText variant="bodyMediumRegular" textColor="textSecondary" style={[styles.center, styles.message]}>
            {message}
          </StyledText>

          <View style={[styles.buttons, { gap: theme.spacing.md }]}>
            {secondaryButtonText && onSecondary ? (
              <StyledButton
                title={secondaryButtonText}
                variant="outline"
                rounded
                onPress={onSecondary}
                containerStyle={styles.button}
              />
            ) : null}
            {onClose ? (
              <StyledButton
                title={buttonText ?? strings.close}
                variant={BUTTON_VARIANT[variant]}
                rounded
                onPress={onClose}
                containerStyle={styles.button}
              />
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  card: {
    alignItems: "center",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 16,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  iconWrap: { marginTop: -30, borderRadius: 999, padding: 6 },
  center: { textAlign: "center" },
  message: { marginTop: 8, marginBottom: 20 },
  buttons: { flexDirection: "row", width: "100%", justifyContent: "center" },
  button: { flex: 1, maxWidth: 220 },
});
