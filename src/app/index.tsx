import { Stack } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { BorderFilterControl } from "@/features/crossings/components/border-filter";
import { CrossingRow } from "@/features/crossings/components/crossing-row";
import { direction, formatAge } from "@/features/crossings/format";
import {
  buildSections,
  NO_READINGS_KEY,
  type BorderFilter,
  type CrossingSection,
} from "@/features/crossings/sections";
import type { Crossing } from "@/features/crossings/types";
import { useCrossings } from "@/features/crossings/use-crossings";
import { useColors } from "@/hooks/use-colors";
import { useNow } from "@/hooks/use-now";

function rowTitle(crossing: Crossing, section: CrossingSection): string | null {
  if (section.key === NO_READINGS_KEY) {
    return [crossing.portName, crossing.crossingName]
      .filter(Boolean)
      .join(" – ");
  }
  // The section header already names a port that has one unnamed crossing.
  return (
    crossing.crossingName ||
    (section.data.length > 1 ? crossing.portName : null)
  );
}

export default function CrossingsScreen() {
  const colors = useColors();
  const now = useNow();
  const { data, loading, failed, refresh } = useCrossings();
  const [filter, setFilter] = useState<BorderFilter>("all");
  const [search, setSearch] = useState("");
  const [pulling, setPulling] = useState(false);

  const sections = useMemo(
    () => (data ? buildSections(data.crossings, filter, search) : []),
    [data, filter, search],
  );

  const onPull = async () => {
    setPulling(true);
    await refresh();
    setPulling(false);
  };

  return (
    <>
      <Stack.SearchBar
        placeholder="Search crossings"
        autoCapitalize="none"
        hideWhenScrolling={false}
        onChangeText={(event) => setSearch(event.nativeEvent.text)}
        onCancelButtonPress={() => setSearch("")}
      />
      <SectionList
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        sections={sections}
        keyExtractor={(crossing) => crossing.id}
        refreshControl={
          <RefreshControl refreshing={pulling} onRefresh={onPull} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <BorderFilterControl value={filter} onChange={setFilter} />
            {data && (
              <Text
                style={[
                  styles.note,
                  { color: failed ? colors.heavy : colors.muted },
                ]}
              >
                {failed
                  ? `Couldn't refresh. Showing waits checked ${formatAge(data.fetchedAt, now)}.`
                  : `${filter === "all" ? "Entering the US" : direction(filter)}. Checked ${formatAge(data.fetchedAt, now)}.`}
              </Text>
            )}
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text
            accessibilityRole="header"
            style={[styles.port, { color: colors.text }]}
          >
            {section.title}
          </Text>
        )}
        renderItem={({ item, section }) => (
          <CrossingRow
            crossing={item}
            title={rowTitle(item, section)}
            now={now}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            {data ? (
              <Text style={[styles.message, { color: colors.muted }]}>
                No crossings match your search.
              </Text>
            ) : failed && !loading ? (
              <>
                <Text style={[styles.message, { color: colors.text }]}>
                  Couldn&apos;t load wait times. Check your connection and try
                  again.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void refresh()}
                  style={[styles.retry, { backgroundColor: colors.selected }]}
                >
                  <Text
                    style={[styles.retryLabel, { color: colors.onSelected }]}
                  >
                    Try again
                  </Text>
                </Pressable>
              </>
            ) : (
              <ActivityIndicator accessibilityLabel="Loading wait times" />
            )}
          </View>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  header: { paddingTop: 12, gap: 12 },
  note: { fontSize: 13 },
  port: { fontSize: 20, fontWeight: "700", marginTop: 20, marginBottom: 8 },
  empty: { paddingVertical: 64, alignItems: "center", gap: 16 },
  message: { fontSize: 16, textAlign: "center" },
  retry: {
    minHeight: 44,
    paddingHorizontal: 24,
    borderRadius: 22,
    justifyContent: "center",
  },
  retryLabel: { fontSize: 15, fontWeight: "600" },
});
