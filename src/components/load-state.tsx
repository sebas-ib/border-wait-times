import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/use-colors";
import { useWords } from "@/i18n/use-words";

import { FONT } from "./type";

type Props = { failed: boolean; onRetry: () => void };

/** Shown until there are wait times to show. */
export function LoadState({ failed, onRetry }: Props) {
  const colors = useColors();
  const words = useWords();
  if (!failed) {
    return (
      <View style={styles.box}>
        <ActivityIndicator
          color={colors.ink}
          accessibilityLabel={words.loading}
        />
      </View>
    );
  }
  return (
    <View style={styles.box}>
      <Text style={[styles.message, { color: colors.ink }]}>
        {words.loadFailed}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={[styles.button, { backgroundColor: colors.block }]}
      >
        <Text style={[styles.label, { color: colors.onBlock }]}>
          {words.retry}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: 48, alignItems: "flex-start", gap: 20 },
  message: { fontFamily: FONT.bold, fontSize: 22, lineHeight: 28 },
  button: { minHeight: 48, paddingHorizontal: 20, justifyContent: "center" },
  label: { fontFamily: FONT.bold, fontSize: 17 },
});
