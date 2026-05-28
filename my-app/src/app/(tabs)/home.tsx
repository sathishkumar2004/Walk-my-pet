import React, { useEffect, useRef, useState } from "react";
import { useUser } from "../../context/UserContext";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    FlatList,
    TouchableOpacity,
    Dimensions,
    NativeScrollEvent,
    NativeSyntheticEvent,
    ActivityIndicator,
    StatusBar,
    Image,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import api, { BASE_URL } from "../../config/api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const BANNERS = [
    {
        id: "1",
        title: "Professional Dog Walking",
        subtitle: "Trusted walkers in your neighbourhood",
        bg: "#2563EB",
        icon: "footsteps-outline" as const,
    },
    {
        id: "2",
        title: "Instant Walk Booking",
        subtitle: "Get a walker in under 15 minutes",
        bg: "#10B981",
        icon: "paw-outline" as const,
    },
    {
        id: "3",
        title: "Pet Sitting & Boarding",
        subtitle: "Safe & loving care when you're away",
        bg: "#8B5CF6",
        icon: "home-outline" as const,
    },
];

const FEATURED_SERVICES = [
    { id: "dog_walking", name: "Dog Walking", basePrice: 30 },
    { id: "grooming", name: "Pet Grooming", basePrice: 50 },
    { id: "pet_sitting", name: "Pet Sitting", basePrice: 100 },
];

type Service = {
    id: string;
    name: string;
    basePrice: number;
    options?: Record<string, any>;
    imageUrl?: string;
};

export default function HomeTab() {
    const router = useRouter();

    const [services, setServices] = useState<Service[]>([]);
    const [servicesLoading, setServicesLoading] = useState(true);
    const [activeBanner, setActiveBanner] = useState(0);
    // user context provides global user state
    const { user, loading: userLoading } = useUser();
    const bannerRef = useRef<FlatList>(null);

    const fetchServices = async () => {
        try {
            setServicesLoading(true);
            const response = await api.get("/services");

            if (response.data?.success) {
                if (response.data.services.length === 0) {
                    await api.post("/services/seed");
                    const refetched = await api.get("/services");
                    if (refetched.data?.success) {
                        setServices(refetched.data.services);
                    }
                } else {
                    setServices(response.data.services);
                }
            }
        } catch (error) {
            console.error("Error loading services:", error);
        } finally {
            setServicesLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
        // User info is now provided by UserContext – no need for a separate fetch
    }, []);

    const handleBannerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
        setActiveBanner(index);
    };

    const getServiceIcon = (id: string) => {
        switch (id) {
            case "dog_walking":
                return { name: "walk" as const, color: "#2563EB", bg: "#EFF6FF" };
            case "pet_sitting":
                return { name: "home" as const, color: "#10B981", bg: "#ECFDF5" };
            case "grooming":
                return { name: "cut" as const, color: "#F59E0B", bg: "#FFFBEB" };
            default:
                return { name: "paw" as const, color: "#6366F1", bg: "#F0F9FF" };
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#2563EB" barStyle="light-content" />

            {/* HEADER - Already Good */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Image
                        source={{ uri: user?.profileImage || "https://cdn-icons-png.flaticon.com/512/4140/4140048.png" }}
                        style={styles.avatar}
                    />
                    <View>
                        <Text style={styles.greeting}>Hello, {user?.displayName || "Pet Parent"}</Text>
                        <Text style={styles.subGreeting}>Welcome back 👋</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.cartBtn}
                    onPress={() => router.push("./cart")}
                >
                    <Ionicons name="cart-outline" size={24} color="#FFFFFF" />
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>2</Text>
                    </View>
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* BANNER */}
                {/* <FlatList
                    ref={bannerRef}
                    data={BANNERS}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    onScroll={handleBannerScroll}
                    scrollEventThrottle={16}
                    renderItem={({ item }) => (
                        <View style={[styles.bannerCard, { backgroundColor: item.bg, width: SCREEN_WIDTH }]}>
                            <Ionicons
                                name={item.icon}
                                size={110}
                                color="rgba(255,255,255,0.18)"
                                style={styles.bannerBgIcon}
                            />

                            <Text style={styles.bannerTitle}>{item.title}</Text>
                            <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>

                            <TouchableOpacity style={styles.bannerBtn}>
                                <Text style={styles.bannerBtnText}>Book Now →</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                /> */}

                {/* DOTS */}
                {/* <View style={styles.dotsRow}>
                    {BANNERS.map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.dot,
                                { backgroundColor: i === activeBanner ? "#2563EB" : "#CBD5E1" },
                            ]}
                        />
                    ))}
                </View> */}

                {/* FEATURED SERVICES */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Featured Services</Text>
                    {FEATURED_SERVICES.map((service) => {
                        const iconConfig = getServiceIcon(service.id);
                        return (
                            <TouchableOpacity
                                key={service.id}
                                style={styles.serviceCard}
                                onPress={() => router.push("./services/services")}
                            >
                                <View style={[styles.serviceIconContainer, { backgroundColor: iconConfig.bg }]}
                                >
                                    <View style={[styles.serviceIconBox, { backgroundColor: iconConfig.color }]}
                                    >
                                        <Ionicons name={iconConfig.name} size={28} color="#FFFFFF" />
                                    </View>
                                </View>
                                <View style={styles.serviceInfo}>
                                    <Text style={styles.serviceLabel}>{service.name}</Text>
                                    <Text style={styles.serviceDesc}>
                                        Starts from <Text style={styles.price}>AED {service.basePrice}</Text>
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={24} color="#94A3B8" />
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* ALL SERVICES */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Our Services</Text>
                    <Text style={styles.sectionSubtitle}>Professional care for your furry friend</Text>

                    {servicesLoading ? (
                        <ActivityIndicator size="large" color="#2563EB" style={{ marginVertical: 30 }} />
                    ) : (
                        services.map((service) => {
                            const iconConfig = getServiceIcon(service.id);
                            return (
                                <TouchableOpacity
                                    key={service.id}
                                    style={styles.serviceCard}
                                    onPress={() => router.push(`./services/${service.id}`)}
                                >
                                    <View style={[styles.serviceIconContainer, { backgroundColor: iconConfig.bg }]}>
                                        <View style={[styles.serviceIconBox, { backgroundColor: iconConfig.color }]}>
                                            <Ionicons name={iconConfig.name} size={28} color="#FFFFFF" />
                                        </View>
                                    </View>

                                    <View style={styles.serviceInfo}>
                                        <Text style={styles.serviceLabel}>{service.name}</Text>
                                        <Text style={styles.serviceDesc}>
                                            Starts from <Text style={styles.price}>AED {service.basePrice}</Text>
                                        </Text>
                                    </View>

                                    <Ionicons name="chevron-forward" size={24} color="#94A3B8" />
                                </TouchableOpacity>
                            );
                        })
                    )}
                </View>

                {/* CTA SECTION */}
                <View style={styles.ctaSection}>
                    <View style={styles.ctaCard}>
                        <Ionicons name="paw" size={52} color="#2563EB" />

                        <Text style={styles.ctaTitle}>Complete Pet Care Platform</Text>
                        <Text style={styles.ctaSubtitle}>
                            Join thousands of happy pet parents who trust Walk My Pet
                        </Text>

                        <TouchableOpacity
                            style={styles.bigBookButton}
                            onPress={() => services.length > 0 && router.push(`./services/${services[0].id}`)}
                        >
                            <Text style={styles.bigBookButtonText}>Configure Your Walk</Text>
                        </TouchableOpacity>

                        <Text style={styles.trustText}>
                            ✓ Live GPS Tracking • ✓ Instant Chat • ✓ 24/7 Support
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },

    header: {
        backgroundColor: "#2563EB",
        paddingTop: 30,
        paddingBottom: 22,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
    },
    headerLeft: { flexDirection: "row", alignItems: "center" },
    avatar: {
        width: 54,
        height: 54,
        borderRadius: 27,
        marginRight: 14,
        borderWidth: 2,
        borderColor: "rgba(255,255,255,0.3)",
    },
    greeting: { fontSize: 22, fontWeight: "800", color: "#FFFFFF" },
    subGreeting: { fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 4 },

    cartBtn: {
        width: 52,
        height: 52,
        borderRadius: 16,
        backgroundColor: "rgba(255,255,255,0.15)",
        justifyContent: "center",
        alignItems: "center",
    },
    badge: {
        position: "absolute",
        top: -4,
        right: -4,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#EF4444",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#2563EB",
    },
    badgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },

    scrollContent: { paddingBottom: 40 },

    // Banner
    bannerCard: {
        paddingHorizontal: 24,
        paddingVertical: 48,
        position: "relative",
        overflow: "hidden",
    },
    bannerBgIcon: { position: "absolute", right: 10, top: 20 },
    bannerTitle: { fontSize: 28, fontWeight: "800", color: "#FFFFFF", marginBottom: 8 },
    bannerSubtitle: { fontSize: 15, color: "rgba(255,255,255,0.9)", lineHeight: 24, marginBottom: 32, width: "75%" },
    bannerBtn: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 26,
        paddingVertical: 14,
        borderRadius: 14,
        alignSelf: "flex-start",
    },
    bannerBtnText: { fontWeight: "700", fontSize: 15, color: "#1E40AF" },

    dotsRow: {
        flexDirection: "row",
        justifyContent: "center",
        paddingVertical: 16,
        gap: 8,
    },
    dot: {
        height: 7,
        width: 7,
        borderRadius: 4,
    },

    // Sections
    section: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 20 },
    sectionTitle: { fontSize: 22, fontWeight: "800", color: "#0F172A", marginBottom: 6, paddingBottom: 10 },
    sectionSubtitle: { fontSize: 14, color: "#64748B", marginBottom: 18 },

    serviceCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        padding: 16,
        marginBottom: 14,
        borderRadius: 20,
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
    },
    serviceIconContainer: { borderRadius: 16, padding: 4 },
    serviceIconBox: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
    },
    serviceInfo: { flex: 1, marginLeft: 16 },
    serviceLabel: { fontSize: 17, fontWeight: "700", color: "#0F172A", marginBottom: 4 },
    serviceDesc: { fontSize: 14, color: "#64748B" },
    price: { fontWeight: "600", color: "#2563EB" },

    // CTA
    ctaSection: { paddingHorizontal: 20, paddingBottom: 30 },
    ctaCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 28,
        alignItems: "center",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
        elevation: 6,
        borderWidth: 1,
        borderColor: "#E0E7FF",
    },
    ctaTitle: { fontSize: 23, fontWeight: "800", color: "#0F172A", textAlign: "center", marginTop: 16, marginBottom: 10 },
    ctaSubtitle: { fontSize: 15, color: "#64748B", textAlign: "center", lineHeight: 24, marginBottom: 24 },
    bigBookButton: {
        backgroundColor: "#2563EB",
        paddingVertical: 16,
        borderRadius: 16,
        width: "100%",
        alignItems: "center",
    },
    bigBookButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
    trustText: { marginTop: 20, fontSize: 13, color: "#64748B", textAlign: "center" },
});