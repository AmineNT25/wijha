import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, View } from "react-native";
import { useEffect, useRef } from "react";

export function WijhaLoader({ size = 82 }: { size?: number }) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced) return;
      animation = Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 3500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      animation.start();
    });
    return () => animation?.stop();
  }, [spin]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return (
    <View style={[styles.loader, { width: size, height: size }]}>
      <Animated.View style={[styles.arc, { transform: [{ rotate }] }]} />
      <Image
        source={require("@/assets/images/favicon.png")}
        style={styles.favicon}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loader: { alignItems: "center", justifyContent: "center" },
  arc: {
    position: "absolute",
    width: "82%",
    height: "82%",
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "#4e74e8",
    borderBottomColor: "transparent",
  },
  favicon: { width: "58%", height: "58%" },
});
