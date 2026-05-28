import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import api from "../../config/api";

type Worker = {
    _id: string;
    name: string;
    role: string;
    phone: string;
    rating: number;
};

type BookingItem = {
    _id: string;
    serviceType: string;
    config: Record<string, any>;
    assignedWorker: Worker | null;
    status: string;
    price: number;
};

type Booking = {
    _id: string;
    totalPrice: number;
    bookingStatus: string;
    paymentStatus: string;
    address: string;
    dateTime: string;
    createdAt: string;
    items: BookingItem[];
};

export default function BookingScreen() {
    const router = useRouter();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchBookings = async () => {
        try {
            const response = await api.get("/bookings");
            if (response.data?.success) {
                setBookings(response.data.bookings || []);
            }
        } catch (error) {
            console.error("Error loading bookings:", error);
            Alert.alert("Error", "Failed to load bookings");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchBookings();
    };

    const handleSimulateTracking = async (bookingId: string) => {
        try {
            const response = await api.post("/workers/simulate-tracking", { bookingId });
            if (response.data?.success) {
                Alert.alert("Simulation Started", "Live tracking has begun!");
                router.push({
                    pathname: "/(tabs)/tracking",
                    params: { bookingId },
                });
            }
        } catch (error: any) {
            Alert.alert("Failed", error.response?.data?.message || "Could not start simulation");
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status?.toLowerCase()) {
            case "completed": return { color: "#10B981", bg: "#ECFDF5" };
            case "ongoing": return { color: "#2563EB", bg: "#EFF6FF" };
            case "assigned": return { color: "#F59E0B", bg: "#FFFBEB" };
            default: return { color: "#64748B", bg: "#F1F5F9" };
        }
    };

    const renderBookingCard = ({ item }: { item: Booking }) => {
        const statusStyle = getStatusStyle(item.bookingStatus);

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View>
                        <Text style={styles.date}>
                            {new Date(item.dateTime).toLocaleDateString('en-US', {
                                weekday: 'short', month: 'short', day: 'numeric'
                            })}
                        </Text>
                        <Text style={styles.time}>
                            {new Date(item.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                    </View>

                    <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                        <Text style={[styles.statusText, { color: statusStyle.color }]}>
                            {item.bookingStatus.toUpperCase()}
                        </Text>
                    </View>
                </View>

                {item.items.map((service) => (
                    <View key={service._id} style={styles.serviceRow}>
                        <Ionicons name="paw-outline" size={20} color="#2563EB" />
                        <Text style={styles.serviceName}>
                            {service.serviceType.replace(/_/g, " ")}
                        </Text>
                        {service.assignedWorker && (
                            <Text style={styles.workerName}>• {service.assignedWorker.name}</Text>
                        )}
                    </View>
                ))}

                <View style={styles.divider} />

                <View style={styles.footer}>
                    <View>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalPrice}>AED {item.totalPrice}</Text>
                    </View>

                    <View style={styles.actionButtons}>
                        {(item.bookingStatus === "assigned" || item.bookingStatus === "ongoing") && (
                            <>
                                <TouchableOpacity
                                    style={styles.trackButton}
                                    onPress={() => router.push({
                                        pathname: "/(tabs)/tracking",
                                        params: { bookingId: item._id }
                                    })}
                                >
                                    <Ionicons name="map" size={18} color="#fff" />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.trackButton, { backgroundColor: '#10B981' }]}
                                    onPress={() => router.push({
                                        pathname: "/(tabs)/messages",
                                        params: { bookingId: item._id }
                                    })}
                                >
                                    <Ionicons name="chatbubble" size={18} color="#fff" />
                                </TouchableOpacity>

                                {item.bookingStatus === "assigned" && (
                                    <TouchableOpacity
                                        style={styles.simulateButton}
                                        onPress={() => handleSimulateTracking(item._id)}
                                    >
                                        <Ionicons name="play-circle" size={18} color="#2563EB" />
                                        <Text style={styles.simulateText}>Simulate</Text>
                                    </TouchableOpacity>
                                )}
                            </>
                        )}
                    </View>
                </View>
            </View>
        );
    };

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={90} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No Bookings Yet</Text>
            <Text style={styles.emptySubtitle}>Your future bookings will appear here</Text>
            <TouchableOpacity style={styles.bookNowBtn} onPress={() => router.push("/(tabs)/home")}>
                <Text style={styles.bookNowText}>Book a Service Now</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Blue Curved Header - Same as Pets Screen */}
            <View style={styles.header}>
                <View style={styles.headerContent}>
                    <Text style={styles.title}>My Bookings</Text>
                    <Text style={styles.subtitle}>Track all your pet care services</Text>
                </View>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#2563EB" />
                </View>
            ) : (
                <FlatList
                    data={bookings}
                    keyExtractor={(item) => item._id}
                    renderItem={renderBookingCard}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#2563EB"]} />
                    }
                    ListEmptyComponent={renderEmpty}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },

    /* Blue Curved Header */
    header: {
        backgroundColor: "#2563EB",
        paddingTop: 20,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        width: "100%",
    },
    title: {
        fontSize: 28,
        fontWeight: "800",
        color: "#FFFFFF",
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 15,
        color: "rgba(255,255,255,0.85)",
        fontWeight: "500",
    },

    listContent: { padding: 16, paddingBottom: 100 },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 18,
        marginBottom: 16,
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 14,
    },
    date: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
    time: { fontSize: 13, color: "#64748B", marginTop: 2 },

    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 20,
    },
    statusText: { fontSize: 12, fontWeight: "700" },

    serviceRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginVertical: 6,
    },
    serviceName: { fontSize: 15, fontWeight: "600", color: "#1E2937" },
    workerName: { fontSize: 14, color: "#64748B", marginLeft: 4 },

    divider: {
        height: 1,
        backgroundColor: "#F1F5F9",
        marginVertical: 14,
    },

    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    totalLabel: { fontSize: 12, color: "#64748B", fontWeight: "500" },
    totalPrice: { fontSize: 20, fontWeight: "800", color: "#2563EB" },

    actionButtons: { flexDirection: "row", gap: 8 },
    trackButton: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
    },
    simulateButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderWidth: 1.5,
        borderColor: "#2563EB",
        borderRadius: 12,
    },
    simulateText: { color: "#2563EB", fontWeight: "600", fontSize: 13 },

    center: { flex: 1, justifyContent: "center", alignItems: "center" },

    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 100,
    },
    emptyTitle: { fontSize: 20, fontWeight: "700", color: "#0F172A", marginTop: 20 },
    emptySubtitle: { fontSize: 15, color: "#64748B", textAlign: "center", marginTop: 8, marginBottom: 30 },
    bookNowBtn: {
        backgroundColor: "#2563EB",
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 14,
    },
    bookNowText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});