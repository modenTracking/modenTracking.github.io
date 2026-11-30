import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { Platform, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { colors } from "@/theme/tokens";
import { ensureWebStyles } from "@/theme/webStyles";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/**
 * Hi Melody = logo + slogan
 * M PLUS Rounded 1c = UI body
 */
function ensureAcFontsCss() {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  const id = "moden-ac-fonts";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Hi+Melody&family=M+PLUS+Rounded+1c:wght@500;700;800&family=Oswald:wght@500;600;700&display=swap";
  document.head.appendChild(link);
}

export default function RootLayout() {
  const [cssReady, setCssReady] = useState(Platform.OS !== "web");
  const [loaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  useEffect(() => {
    ensureAcFontsCss();
    ensureWebStyles();
    // Give Google Fonts a beat to apply aliases on web.
    const t = setTimeout(() => setCssReady(true), Platform.OS === "web" ? 80 : 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (loaded && cssReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [loaded, cssReady]);

  if (!loaded || !cssReady) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.pine },
          animation: "fade",
        }}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pine },
});
