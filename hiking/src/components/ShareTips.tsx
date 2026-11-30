import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { BRAND, SNS_TARGETS, type SnsTargetId } from "@/brand";
import { AnimHeart, AnimShare } from "@/components/ac/AnimatedLineIcons";
import {
  IconFacebook,
  IconInstagram,
  IconTwitter,
} from "@/components/ac/SnsIcons";
import { fonts, spacing } from "@/theme/tokens";

type Props = {
  ready?: boolean;
  onShareTarget?: (id: SnsTargetId) => void | Promise<void>;
};

const ICONS: Record<SnsTargetId, (p: { size?: number }) => ReactNode> = {
  twitter: (p) => <IconTwitter size={p.size ?? 18} />,
  facebook: (p) => <IconFacebook size={p.size ?? 18} />,
  instagram: (p) => <IconInstagram size={p.size ?? 18} />,
};

/** Collage-style white SNS squircle strip — shares MP4 file when ready. */
export function ShareTips({ ready = false, onShareTarget }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.hintRow}>
        {ready ? <AnimHeart size={18} dark /> : <AnimShare size={18} dark />}
        <Text style={styles.copy}>
          {ready
            ? "아이콘을 누르면 영상 파일을 공유할 수 있어요."
            : BRAND.shareHint}
        </Text>
      </View>
      <View style={styles.row}>
        {SNS_TARGETS.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${item.label}로 공유`}
            disabled={!ready}
            onPress={() => onShareTarget?.(item.id)}
            style={({ pressed }) => [
              styles.iconBtn,
              !ready && styles.iconIdle,
              pressed && styles.iconPressed,
            ]}
          >
            {ICONS[item.id]({ size: 18 })}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
    alignItems: "flex-start",
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  copy: {
    fontFamily: fonts.body,
    color: "rgba(26,36,48,0.7)",
    fontSize: 13,
    lineHeight: 18,
    flexShrink: 1,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.14)",
    alignItems: "center",
    justifyContent: "center",
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as object) : null),
  },
  iconIdle: {
    opacity: 0.4,
  },
  iconPressed: {
    opacity: 0.85,
    transform: [{ translateY: 1 }],
  },
});
