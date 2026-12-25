import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LanguageChoice } from "@/components/language-choice";
import { LoadState } from "@/components/load-state";
import { TabTitle } from "@/components/tab-title";
import { FONT } from "@/components/type";
import { AnswerView } from "@/features/crossings/components/answer-view";
import { MODES, openingHours } from "@/features/crossings/format";
import { useCrossings } from "@/features/crossings/use-crossings";
import { useColors } from "@/hooks/use-colors";
import { useNow } from "@/hooks/use-now";
import { useWide } from "@/hooks/use-wide";
import { useWords } from "@/i18n/use-words";

export default function CrossingScreen() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const colors = useColors();
  const words = useWords();
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const now = useNow();
  const { data, failed, loading, refresh } = useCrossings();
  const crossing = data?.crossings.find((c) => c.id === id);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.page,
        wide && styles.pageWide,
        { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 },
      ]}
      contentInsetAdjustmentBehavior="never"
    >
      <Stack.Screen
        options={{ title: crossing?.portName ?? words.crossingTitle }}
      />
      <TabTitle title={crossing?.portName ?? words.crossingTitle} />
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.dismissTo("/")}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <Text style={[styles.backLabel, { color: colors.ink }]}>
            ‹ {words.back}
          </Text>
        </Pressable>
        <View>
          <LanguageChoice short={!wide} />
        </View>
      </View>

      {crossing ? (
        <>
          <Text
            accessibilityRole="header"
            style={[styles.port, { color: colors.ink }]}
          >
            {[crossing.portName, crossing.crossingName]
              .filter(Boolean)
              .join(", ")}
          </Text>
          <Text style={[styles.meta, { color: colors.muted }]}>
            {[
              words.intoUsa[crossing.border],
              crossing.hours &&
                words.hours(openingHours(crossing.hours, words)),
            ]
              .filter(Boolean)
              .join("\n")}
          </Text>
          <AnswerView
            key={crossing.id}
            crossing={crossing}
            now={now}
            initialMode={MODES.find((m) => m === mode)}
          />
          {crossing.notice !== "" && (
            <View style={styles.notice}>
              <Text
                accessibilityRole="header"
                style={[styles.noticeTitle, { color: colors.ink }]}
              >
                {words.notice}
              </Text>
              {words.noticeLanguage && (
                <Text style={[styles.meta, { color: colors.muted }]}>
                  {words.noticeLanguage}
                </Text>
              )}
              <Text style={[styles.noticeText, { color: colors.ink }]}>
                {crossing.notice}
              </Text>
            </View>
          )}
        </>
      ) : data ? (
        <Text style={[styles.port, { color: colors.ink }]}>
          {words.notListed}
        </Text>
      ) : (
        <LoadState failed={failed && !loading} onRetry={() => void refresh()} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20 },
  pageWide: {
    paddingHorizontal: 48,
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  back: { minHeight: 44, justifyContent: "center", flexShrink: 1 },
  pressed: { opacity: 0.6 },
  backLabel: { fontFamily: FONT.bold, fontSize: 17 },
  port: { fontFamily: FONT.bold, fontSize: 30, lineHeight: 36, marginTop: 6 },
  meta: { fontFamily: FONT.medium, fontSize: 15, lineHeight: 21, marginTop: 4 },
  notice: { marginTop: 36, gap: 6, maxWidth: 680 },
  noticeTitle: { fontFamily: FONT.bold, fontSize: 20, lineHeight: 26 },
  noticeText: { fontFamily: FONT.medium, fontSize: 16, lineHeight: 24 },
});
