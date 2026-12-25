import { Link } from "expo-router";
import { useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Choice } from "@/components/choice";
import { LanguageChoice } from "@/components/language-choice";
import { LoadState } from "@/components/load-state";
import { TabTitle } from "@/components/tab-title";
import { FONT } from "@/components/type";
import { MapStop } from "@/features/crossings/components/map-stop";
import { formatAge, MODES } from "@/features/crossings/format";
import { buildLineMap } from "@/features/crossings/line-map";
import type { Border, TravelMode } from "@/features/crossings/types";
import { useCrossings } from "@/features/crossings/use-crossings";
import { useColors } from "@/hooks/use-colors";
import { useNow } from "@/hooks/use-now";
import { useWide } from "@/hooks/use-wide";
import { useWords } from "@/i18n/use-words";

const BORDERS: Border[] = ["mexico", "canada"];

export default function MapScreen() {
  const colors = useColors();
  const words = useWords();
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { data, loading, failed, refresh } = useCrossings();
  const [border, setBorder] = useState<Border>("mexico");
  const [mode, setMode] = useState<TravelMode>("car");
  const [search, setSearch] = useState("");
  const [pulling, setPulling] = useState(false);

  const { stretches, silent } = useMemo(
    () => buildLineMap(data?.crossings ?? [], border, mode, search, now, words),
    [data, border, mode, search, now, words],
  );

  const onPull = async () => {
    setPulling(true);
    await refresh();
    setPulling(false);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.page,
        wide && styles.pageWide,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 },
      ]}
      contentInsetAdjustmentBehavior="never"
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={pulling}
          onRefresh={onPull}
          tintColor={colors.ink}
        />
      }
    >
      <TabTitle title={words.appTitle} />
      <LanguageChoice />
      <Text
        accessibilityRole="header"
        style={[styles.title, wide && styles.titleWide, { color: colors.ink }]}
      >
        {words.title}
      </Text>
      <View style={[styles.controls, wide && styles.controlsWide]}>
        <View style={wide && styles.control}>
          <Choice
            label={words.border}
            options={BORDERS.map((b) => ({ value: b, label: words.from[b] }))}
            value={border}
            onChange={setBorder}
          />
        </View>
        <View style={wide && styles.control}>
          <Choice
            label={words.howCrossing}
            options={MODES.map((m) => ({ value: m, label: words.modes[m] }))}
            value={mode}
            onChange={setMode}
          />
        </View>
        <View style={wide && styles.control}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={words.search}
            accessibilityLabel={words.search}
            placeholderTextColor={colors.muted}
            selectionColor={colors.ink}
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
            returnKeyType="search"
            style={[
              styles.search,
              { color: colors.ink, borderColor: colors.ink },
            ]}
          />
        </View>
      </View>
      {data && (
        <Text style={[styles.note, { color: colors.muted }]}>
          {failed
            ? words.notRefreshed(formatAge(data.fetchedAt, now, words))
            : words.checked(formatAge(data.fetchedAt, now, words))}
        </Text>
      )}

      {!data && (
        <LoadState failed={failed && !loading} onRetry={() => void refresh()} />
      )}
      {data && stretches.length === 0 && silent.length === 0 && (
        <Text style={[styles.empty, { color: colors.ink }]}>
          {words.noMatch}
        </Text>
      )}

      {stretches.map(({ name, stops }) => (
        <View key={name} style={styles.stretch}>
          <Text
            accessibilityRole="header"
            style={[styles.state, { color: colors.ink }]}
          >
            {name}
          </Text>
          <View style={wide && styles.across}>
            {stops.map((stop, index) => (
              <MapStop
                key={stop.crossing.id}
                stop={stop}
                now={now}
                first={index === 0}
                last={index === stops.length - 1}
                across={wide}
              />
            ))}
          </View>
        </View>
      ))}

      {silent.length > 0 && (
        <View style={styles.stretch}>
          <Text
            accessibilityRole="header"
            style={[styles.state, { color: colors.ink }]}
          >
            {words.silent}
          </Text>
          {silent.map((crossing) => (
            <Link
              key={crossing.id}
              href={{
                pathname: "/crossing/[id]",
                params: { id: crossing.id, mode },
              }}
              asChild
            >
              <Pressable style={styles.silent}>
                <Text style={[styles.silentName, { color: colors.muted }]}>
                  {[crossing.portName, crossing.crossingName]
                    .filter(Boolean)
                    .join(", ")}
                </Text>
              </Pressable>
            </Link>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20 },
  pageWide: {
    paddingHorizontal: 48,
    width: "100%",
    maxWidth: 1400,
    alignSelf: "center",
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 38,
    lineHeight: 41,
    letterSpacing: -1,
    marginTop: 16,
  },
  titleWide: {
    fontSize: 72,
    lineHeight: 76,
    letterSpacing: -2.5,
    marginTop: 24,
  },
  controls: { marginTop: 18, gap: 10 },
  controlsWide: { flexDirection: "row", gap: 20, marginTop: 28 },
  control: { flex: 1 },
  search: {
    fontFamily: FONT.medium,
    fontSize: 17,
    height: 46,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  note: {
    fontFamily: FONT.medium,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 12,
  },
  empty: { fontFamily: FONT.bold, fontSize: 22, marginTop: 32 },
  stretch: { marginTop: 28 },
  state: {
    fontFamily: FONT.bold,
    fontSize: 24,
    lineHeight: 30,
    marginBottom: 6,
  },
  across: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  silent: { minHeight: 44, justifyContent: "center" },
  silentName: { fontFamily: FONT.medium, fontSize: 17 },
});
