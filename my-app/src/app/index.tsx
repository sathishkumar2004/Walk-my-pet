import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from "expo-status-bar";
// import { useRouter } from "expo-router";

export default function Index() {
  const router = useRouter();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideUpAnim = useRef(new Animated.Value(50)).current;
  const dot1Anim = useRef(new Animated.Value(0.3)).current;
  const dot2Anim = useRef(new Animated.Value(0.3)).current;
  const dot3Anim = useRef(new Animated.Value(0.3)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance Animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1.2)),
      }),
      Animated.timing(slideUpAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
    ]).start();

    // Rotating Paw
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    ).start();

    // Pulse Effect
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Loading Dots
    const animateDot = (animValue: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
          Animated.timing(animValue, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    };

    animateDot(dot1Anim, 0);
    animateDot(dot2Anim, 200);
    animateDot(dot3Anim, 400);

    // Progress Bar
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2800,
      useNativeDriver: false,
      easing: Easing.linear,
    }).start();

    // Auto Redirect after loading
    const timeout = setTimeout(() => {
      router.replace("./(tabs)/home");
    }, 3200); // Slightly longer than progress animation

    return () => clearTimeout(timeout);
  }, [router]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideUpAnim }] },
        ]}
      >
        {/* Logo */}
        <Animated.View
          style={[
            styles.logoContainer,
            { transform: [{ scale: scaleAnim }, { scale: pulseAnim }] },
          ]}
        >
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Ionicons name="paw" size={58} color="#2563EB" />
          </Animated.View>
        </Animated.View>

        <Animated.Text style={[styles.appName, { opacity: fadeAnim }]}>
          Walk My Pet
        </Animated.Text>

        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={styles.tagline}>Connecting you with happy walks...</Text>
          <View style={styles.underline} />
        </Animated.View>

        {/* Loader Section */}
        <Animated.View
          style={[
            styles.loaderContainer,
            { opacity: fadeAnim, transform: [{ scale: fadeAnim }] },
          ]}
        >
          <View style={styles.progressBarContainer}>
            <Animated.View style={[styles.progressBar, { width: progressWidth }]}>
              <Animated.View
                style={[
                  styles.shimmer,
                  { transform: [{ translateX: shimmerTranslate }] },
                ]}
              />
            </Animated.View>
          </View>

          <ActivityIndicator size="large" color="#2563EB" style={styles.loader} />

          <Text style={styles.loadingText}>Preparing your experience...</Text>

          <View style={styles.dotsContainer}>
            <Animated.View style={[styles.dot, { opacity: dot1Anim, transform: [{ scale: dot1Anim }] }]} />
            <Animated.View style={[styles.dot, { opacity: dot2Anim, transform: [{ scale: dot2Anim }] }]} />
            <Animated.View style={[styles.dot, { opacity: dot3Anim, transform: [{ scale: dot3Anim }] }]} />
          </View>

          {/* <Animated.Text style={styles.percentageText}>
            {progressAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ["0", "100"],
            })}
            %
          </Animated.Text> */}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  logoContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  appName: {
    fontSize: 38,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 15.5,
    color: "#64748B",
    textAlign: "center",
    fontWeight: "500",
  },
  underline: {
    width: 64,
    height: 3.5,
    backgroundColor: "#2563EB",
    borderRadius: 3,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 40,
  },
  loaderContainer: {
    alignItems: "center",
    width: '100%',
    marginTop: 10,
  },
  progressBarContainer: {
    width: 220,
    height: 5,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
    marginBottom: 32,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: "#2563EB",
    borderRadius: 3,
    position: 'relative',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 80,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.4)',
    transform: [{ skewX: '-25deg' }],
  },
  loader: { marginBottom: 18 },
  loadingText: {
    fontSize: 14.5,
    color: "#64748B",
    fontWeight: "500",
    marginBottom: 14,
  },
  dotsContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#2563EB",
  },
  percentageText: {
    fontSize: 13,
    color: "#2563EB",
    fontWeight: "700",
  },
});


import { useRouter } from "expo-router";

const router = useRouter();

router.replace("/(tabs)/home");