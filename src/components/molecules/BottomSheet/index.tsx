import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../../theme/ThemeContext";
import { useStrings } from "../../../theme/strings";
import { ABSOLUTE_FILL } from "../../../theme";
import StyledText from "../../atoms/StyledText";
import StyledIcon from "../../atoms/StyledIcon";

export interface BottomSheetProps {
  visible: boolean;
  /** Backdrop, close icon and Android back button. */
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** When false, the backdrop and back button don't close it (the close icon is hidden too). Default true. */
  dismissible?: boolean;
  /** Wrap the content in a ScrollView. Default true. */
  scrollable?: boolean;
  /** Max height as a fraction of the screen. Default 0.85. */
  maxHeightRatio?: number;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Sheet that slides up from the bottom, built on React Native's Modal so it works the
 * same on iOS, Android and web (no gesture or native dependencies).
 */
export default function BottomSheet({
  visible,
  onClose,
  title,
  children,
  dismissible = true,
  scrollable = true,
  maxHeightRatio = 0.85,
  contentStyle,
  testID,
}: BottomSheetProps) {
  const theme = useTheme();
  const strings = useStrings();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={dismissible ? onClose : undefined} testID={testID}>
      <View style={styles.root}>
        <Pressable
          style={[ABSOLUTE_FILL, { backgroundColor: theme.colors.overlay }]}
          onPress={dismissible ? onClose : undefined}
          accessibilityLabel={strings.close}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              maxHeight: `${Math.round(maxHeightRatio * 100)}%`,
              paddingBottom: Math.max(insets.bottom, theme.spacing.lg),
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
          {title || dismissible ? (
            <View style={styles.header}>
              <StyledText variant="bodyLargeBold" style={styles.title} numberOfLines={1}>
                {title ?? ""}
              </StyledText>
              {dismissible ? (
                <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={strings.close}>
                  <StyledIcon name="close" size={22} />
                </Pressable>
              ) : null}
            </View>
          ) : null}
          {scrollable ? (
            <ScrollView style={styles.body} contentContainerStyle={[styles.content, contentStyle]} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.content, contentStyle]}>{children}</View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginTop: 8 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, gap: 12 },
  title: { flex: 1 },
  body: { flexGrow: 0 },
  content: { paddingHorizontal: 16, paddingTop: 8 },
});
