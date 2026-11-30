import { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, View, type StyleProp, type ViewStyle } from "react-native";

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
};

/** Kling-like scroll fade-up (web IntersectionObserver). */
export function Reveal({ children, style, delay = 0 }: Props) {
  const ref = useRef<View>(null);
  const [on, setOn] = useState(Platform.OS !== "web");

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const node = ref.current as unknown as HTMLElement | null;
    if (!node || typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          window.setTimeout(() => setOn(true), delay);
          io.disconnect();
        }
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [delay]);

  if (Platform.OS === "web") {
    return (
      <View
        ref={ref}
        // @ts-expect-error web className
        className={`mh-reveal${on ? " is-in" : ""}`}
        style={[{ transitionDelay: `${delay}ms` } as ViewStyle, style]}
      >
        {children}
      </View>
    );
  }

  return <View style={[{ opacity: on ? 1 : 0 }, style]}>{children}</View>;
}
