import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Switch,
    ActivityIndicator,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import api from "../../config/api";

type Service = {
    _id: string;
    title: string;
    serviceKey: string;
    active: boolean;
    pricing: any;
};

export default function ManageServices() {
    const router = useRouter();
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            setLoading(true);
            const response = await api.get("/services");
            if (response.data?.success) {
                // Ensure only the three fixed services are shown
                const filtered = response.data.services.filter((s: any) =>
                    ["pet_walking", "pet_sitting", "pet_taxi"].includes(s.serviceKey)
                );
                setServices(filtered);
            }
        } catch (error) {
            console.error("Error loading services:", error);
            Alert.alert("Error", "Failed to load services");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleActive = async (serviceKey: string, currentVal: boolean) => {
        try {
            // Optimistic UI update
            setServices((prev) =>
                prev.map((s) => (s.serviceKey === serviceKey ? { ...s, active: !currentVal } : s))
            );

            const response = await api.put(`/services/${serviceKey}`, { active: !currentVal });
            if (!response.data?.success) {
                // Revert
                setServices((prev) =>
                    prev.map((s) => (s.serviceKey === serviceKey ? { ...s, active: currentVal } : s))
                );
                Alert.alert("Error", "Failed to update service status");
            }
        } catch (error) {
            // Revert
            setServices((prev) =>
                prev.map((s) => (s.serviceKey === serviceKey ? { ...s, active: currentVal } : s))
            );
            console.error("Error toggling active status:", error);
            Alert.alert("Error", "Failed to update status");
        }
    };

    const getServiceIcon = (key: string) => {
        switch (key) {
            case "pet_walking":
                return "walk";
            case "pet_sitting":
                return "home";
            case "pet_taxi":
                return "car";
            default:
                return "paw";
        }
    };

    const getServiceColor = (key: string) => {
        switch (key) {
            case "pet_walking":
                return "#2563EB";
            case "pet_sitting":
                return "#16A34A";
            case "pet_taxi":
                return "#EA580C";
            default:
                return "#4F46E5";
        }
    };

    const renderPricingInfo = (item: Service) => {
        const pricing = item.pricing || {};
        if (item.serviceKey === "pet_walking") {
            return (
                <View style={styles.pricingContainer}>
                    <Text style={styles.priceItem}>Morning: <Text style={styles.priceVal}>AED {pricing.morning || 0}</Text></Text>
                    <Text style={styles.priceItem}>Evening: <Text style={styles.priceVal}>AED {pricing.evening || 0}</Text></Text>
                    <Text style={styles.priceItem}>Both: <Text style={styles.priceVal}>AED {pricing.both || 0}</Text></Text>
                </View>
            );
        }
        if (item.serviceKey === "pet_sitting") {
            return (
                <View style={styles.pricingContainer}>
                    <Text style={styles.priceItem}>Hourly: <Text style={styles.priceVal}>AED {pricing.hourly || 0}</Text></Text>
                    <Text style={styles.priceItem}>One Day: <Text style={styles.priceVal}>AED {pricing.oneDay || 0}</Text></Text>
                    <Text style={styles.priceItem}>Overnight Extra: <Text style={styles.priceVal}>AED {pricing.overnightExtra || 0}</Text></Text>
                </View>
            );
        }
        if (item.serviceKey === "pet_taxi") {
            return (
                <View style={styles.pricingContainer}>
                    <Text style={styles.priceItem}>Pickup: <Text style={styles.priceVal}>AED {pricing.pickup || 0}</Text></Text>
                    <Text style={styles.priceItem}>Drop: <Text style={styles.priceVal}>AED {pricing.drop || 0}</Text></Text>
                    <Text style={styles.priceItem}>Both: <Text style={styles.priceVal}>AED {pricing.both || 0}</Text></Text>
                </View>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Services Config</Text>
                <Text style={styles.headerSubtitle}>Enable/disable services and manage pricing</Text>
            </View>

            {services.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="cloud-offline" size={54} color="#94A3B8" />
                    <Text style={styles.emptyText}>No services found in DB</Text>
                    <TouchableOpacity
                        style={styles.seedBtn}
                        onPress={async () => {
                            try {
                                setLoading(true);
                                await api.post("/services/seed");
                                await fetchServices();
                            } catch (e) {
                                Alert.alert("Seeding failed", "Could not seed default services");
                            } finally {
                                setLoading(false);
                            }
                        }}
                    >
                        <Text style={styles.seedText}>Seed Default Services</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={services}
                    keyExtractor={(item) => item.serviceKey}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => {
                        const sColor = getServiceColor(item.serviceKey);
                        return (
                            <View style={[styles.card, !item.active && styles.cardInactive]}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.headerLeft}>
                                        <View style={[styles.iconBox, { backgroundColor: `${sColor}15` }]}>
                                            <Ionicons
                                                name={getServiceIcon(item.serviceKey) as any}
                                                size={24}
                                                color={sColor}
                                            />
                                        </View>
                                        <Text style={styles.title}>{item.title}</Text>
                                    </View>
                                    <Switch
                                        value={item.active}
                                        onValueChange={() => handleToggleActive(item.serviceKey, item.active)}
                                        trackColor={{ false: "#E2E8F0", true: `${sColor}30` }}
                                        thumbColor={item.active ? sColor : "#94A3B8"}
                                    />
                                </View>

                                <Text style={styles.statusLabel}>
                                    STATUS: <Text style={{ color: item.active ? "#16A34A" : "#EF4444", fontWeight: "800" }}>{item.active ? "ACTIVE" : "DISABLED"}</Text>
                                </Text>

                                <View style={styles.divider} />

                                {renderPricingInfo(item)}

                                <View style={styles.divider} />

                                <TouchableOpacity
                                    style={[styles.editBtn, { borderColor: sColor }]}
                                    onPress={() => router.push(`/admin/service-form?serviceKey=${item.serviceKey}`)}
                                >
                                    <Ionicons name="settings-outline" size={16} color={sColor} />
                                    <Text style={[styles.editText, { color: sColor }]}>Edit Pricing</Text>
                                </TouchableOpacity>
                            </View>
                        );
                    }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: "800",
        color: "#0F172A",
    },
    headerSubtitle: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 4,
    },
    listContent: {
        padding: 20,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    cardInactive: {
        opacity: 0.85,
        backgroundColor: "#FAFAFA",
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: "800",
        color: "#0F172A",
    },
    statusLabel: {
        fontSize: 11,
        fontWeight: "700",
        color: "#64748B",
        marginLeft: 60,
        marginTop: -6,
    },
    divider: {
        height: 1,
        backgroundColor: "#F1F5F9",
        marginVertical: 14,
    },
    pricingContainer: {
        backgroundColor: "#F8FAFC",
        borderRadius: 16,
        padding: 14,
        gap: 8,
    },
    priceItem: {
        fontSize: 13,
        fontWeight: "600",
        color: "#475569",
    },
    priceVal: {
        color: "#0F172A",
        fontWeight: "800",
    },
    editBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderRadius: 16,
        height: 48,
        gap: 8,
    },
    editText: {
        fontWeight: "700",
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: "center",
        marginTop: 80,
        padding: 20,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#64748B",
        marginTop: 14,
        marginBottom: 20,
    },
    seedBtn: {
        backgroundColor: "#2563EB",
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 14,
    },
    seedText: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
});
