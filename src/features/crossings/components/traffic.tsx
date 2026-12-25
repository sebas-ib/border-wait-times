import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { FONT } from "@/components/type";
import { useColors } from "@/hooks/use-colors";
import { useWords } from "@/i18n/use-words";

import { appleTrafficUrl, googleTrafficUrl, type Place } from "../places";

type Props = { place: Place };

/** Opens live road traffic at a crossing, to see where the line starts. */
export function Traffic({ place }: Props) {
  const colors = useColors();
  const words = useWords();
  return (
    <View style={styles.section}>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.ink }]}
      >
        {words.traffic}
      </Text>
      <Text style={[styles.note, { color: colors.muted }]}>
        {words.trafficNote}
      </Text>
      <View style={styles.buttons}>
        <MapButton label="Apple Maps" url={appleTrafficUrl(place)} />
        <MapButton label="Google Maps" url={googleTrafficUrl(place)} />
      </View>
      {Platform.OS !== "ios" && (
        <Text style={[styles.note, { color: colors.muted }]}>
          {words.appleNote}
        </Text>
      )}
    </View>
  );
}

function MapButton({ label, url }: { label: string; url: string }) {
  const colors = useColors();
  const words = useWords();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={words.trafficIn(label)}
      onPress={() => void Linking.openURL(url)}
      style={({ pressed }) => [
        styles.button,
        { borderColor: colors.ink },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 32, gap: 10 },
  title: { fontFamily: FONT.bold, fontSize: 20, lineHeight: 26 },
  note: { fontFamily: FONT.medium, fontSize: 15, lineHeight: 21 },
  buttons: { flexDirection: "row", gap: 10 },
  button: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
  label: { fontFamily: FONT.bold, fontSize: 17 },
});
