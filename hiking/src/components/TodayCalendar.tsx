import { useMemo } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

function daysInMonth(year: number, monthIndex: number) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Drawn to match the collage calendar in the hero photo:
 * wide bold white sans, "MON , D", 6+5 day grid, soft yellow halo on today.
 */
export function TodayCalendar() {
  const { month, day, row1, row2 } = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    const dim = daysInMonth(y, m);

    // Same window shape as the photo (11 days, 6 then 5)
    let start = Math.max(1, d - 4);
    let end = Math.min(dim, start + 10);
    if (end - start < 10) start = Math.max(1, end - 10);

    const all: number[] = [];
    for (let i = start; i <= end; i++) all.push(i);
    while (all.length < 11 && all[all.length - 1] < dim) {
      all.push(all[all.length - 1] + 1);
    }

    return {
      month: MONTHS[m],
      day: d,
      row1: all.slice(0, 6),
      row2: all.slice(6, 11),
    };
  }, []);

  return (
    <View style={styles.wrap} pointerEvents="none">
      <View style={styles.head}>
        <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3"
            y="5"
            width="18"
            height="16"
            rx="2"
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
          <Path
            d="M8 3.5v3M16 3.5v3M3 10h18"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="square"
          />
        </Svg>
        <Text
          style={styles.headText}
          // @ts-expect-error web className
          className={Platform.OS === "web" ? "mh-cal-photo" : undefined}
        >
          {`${month} , ${day}`}
        </Text>
      </View>

      <View style={styles.grid}>
        <View style={styles.row}>
          {row1.map((n) => (
            <Day key={`a-${n}`} n={n} active={n === day} />
          ))}
        </View>
        <View style={styles.row}>
          {row2.map((n) => (
            <Day key={`b-${n}`} n={n} active={n === day} />
          ))}
        </View>
      </View>
    </View>
  );
}

function Day({ n, active }: { n: number; active: boolean }) {
  return (
    <View style={styles.daySlot}>
      {active ? <View style={styles.halo} /> : null}
      <Text
        style={[styles.dayText, active && styles.dayTextActive]}
        // @ts-expect-error web className
        className={Platform.OS === "web" ? "mh-cal-photo" : undefined}
      >
        {n}
      </Text>
    </View>
  );
}

const PHOTO_SANS =
  Platform.OS === "web"
    ? ('"Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif' as const)
    : "sans-serif";

const styles = StyleSheet.create({
  wrap: {
    gap: 11,
    alignSelf: "flex-start",
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  headText: {
    fontFamily: PHOTO_SANS,
    fontWeight: "900",
    color: "#FFFFFF",
    fontSize: 17,
    letterSpacing: 0.8,
    includeFontPadding: false,
  },
  grid: {
    gap: 9,
  },
  row: {
    flexDirection: "row",
    gap: 14,
  },
  daySlot: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  halo: {
    position: "absolute",
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255, 214, 64, 0.55)",
  },
  dayText: {
    fontFamily: PHOTO_SANS,
    fontWeight: "800",
    color: "#FFFFFF",
    fontSize: 14,
    letterSpacing: 0.2,
    zIndex: 1,
  },
  dayTextActive: {
    color: "#FFFFFF",
  },
});
