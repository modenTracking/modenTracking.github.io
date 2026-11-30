import { createElement, useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { HeroPath } from "@/components/HeroPath";
import { colors, fonts } from "@/theme/tokens";

const heroSource = require("../../assets/hero.mp4") as
  | string
  | number
  | { uri: string };

function resolveUri(): string | null {
  if (typeof heroSource === "string") return heroSource;
  if (heroSource && typeof heroSource === "object" && "uri" in heroSource) {
    return String(heroSource.uri);
  }
  return null;
}

type Props = {
  muted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  showMute?: boolean;
};

/** Full-bleed looping hero with optional mute control (Kling-style). */
export function HeroVideo({
  muted = true,
  onMutedChange,
  showMute = true,
}: Props) {
  const [failed, setFailed] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const uri = resolveUri();

  useEffect(() => {
    setIsMuted(muted);
  }, [muted]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = isMuted;
  }, [isMuted]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    onMutedChange?.(next);
  };

  if (Platform.OS !== "web" || !uri || failed) {
    return <HeroPath />;
  }

  return (
    <View style={styles.wrap}>
      {createElement("video", {
        ref: (el: HTMLVideoElement | null) => {
          videoRef.current = el;
        },
        src: uri,
        autoPlay: true,
        muted: isMuted,
        loop: true,
        playsInline: true,
        preload: "metadata",
        onError: () => setFailed(true),
        style: {
          width: "100%",
          height: "100%",
          objectFit: "cover",
          position: "absolute",
          inset: 0,
        },
      })}
      {showMute ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMuted ? "Unmute" : "Mute"}
          onPress={toggleMute}
          style={styles.mute}
        >
          <Text style={styles.muteLabel}>{isMuted ? "unmute" : "mute"}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#B8E068",
  },
  mute: {
    position: "absolute",
    right: 20,
    bottom: 20,
    zIndex: 5,
    minWidth: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  muteLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.paper,
    letterSpacing: 0.3,
  },
});
