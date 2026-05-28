import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type BookingConfirmProps = {
    route: any;
    navigation: any;
};

export default function DogWalkingConfirm({ route, navigation }: BookingConfirmProps) {
    const { selectedPets = [], petsData = [], selectedWalk = "morning", date } = route.params || {};

    const walkTypeText: any = {
        morning: "Morning Walk (6:00 AM - 9:00 AM)",
        evening: "Evening Walk (5:00 PM - 8:00 PM)",
        both: "Both Morning & Evening",
    };

    // Safe date handling
    let bookingDate = "Not selected";
    try {
        if (date) {
            bookingDate = new Date(date).toDateString();
        }
    } catch (e) {
        bookingDate = "Invalid Date";
    }

    const walkType = walkTypeText[selectedWalk] || selectedWalk;
    const totalAmount = selectedPets.length * 450;

    const handleConfirmBooking = () => {
        Alert.alert(
            "🎉 Booking Confirmed!",
            `Your dog walking booking has been placed successfully.\n\nTotal: ₹${totalAmount}`,
            [{ text: "Done", onPress: () => navigation.navigate("Home") }]
        );
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Ionicons name="checkmark-circle" size={85} color="#16A34A" />
                <Text style={styles.title}>Booking Summary</Text>
                <Text style={styles.subtitle}>Review before confirming</Text>
            </View>

            {/* Schedule */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>📅 Schedule</Text>
                <View style={styles.row}>
                    <Text style={styles.label}>Date</Text>
                    <Text style={styles.value}>{bookingDate}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.label}>Walk Time</Text>
                    <Text style={styles.value}>{walkType}</Text>
                </View>
            </View>

            {/* Selected Pets */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>🐾 Selected Pets ({selectedPets.length})</Text>
                {selectedPets.length === 0 ? (
                    <Text style={{ color: "#EF4444", textAlign: "center", padding: 10 }}>
                        No pets selected
                    </Text>
                ) : (
                    selectedPets.map((petId: string) => {
                        const pet = petsData.find((p: any) => p._id === petId);
                        return (
                            <View key={petId} style={styles.petRow}>
                                <View style={styles.petAvatarSmall}>
                                    <Ionicons name="paw" size={22} color="#2563EB" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.petName}>{pet?.name || "Unknown"}</Text>
                                    <Text style={styles.petBreed}>{pet?.breed || ""}</Text>
                                </View>
                                <Text style={styles.pricePerPet}>₹450</Text>
                            </View>
                        );
                    })
                )}
            </View>

            {/* Price Summary */}
            <View style={styles.priceCard}>
                <Text style={styles.priceLabel}>Total Amount</Text>
                <Text style={styles.totalPrice}>₹{totalAmount}</Text>
                <Text style={styles.priceNote}>
                    ₹450 × {selectedPets.length} pet{selectedPets.length > 1 ? "s" : ""}
                </Text>
            </View>

            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmBooking}>
                <Text style={styles.confirmButtonText}>Confirm & Book Now</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Text style={styles.backButtonText}>← Edit Booking</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },
    content: { padding: 20, paddingBottom: 40 },
    header: { alignItems: "center", marginBottom: 32 },
    title: { fontSize: 28, fontWeight: "800", color: "#0F172A", marginTop: 12 },
    subtitle: { fontSize: 16, color: "#64748B", textAlign: "center" },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    cardTitle: { fontSize: 17, fontWeight: "700", color: "#0F172A", marginBottom: 16 },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    label: { fontSize: 15, color: "#64748B" },
    value: { fontSize: 15, fontWeight: "600", color: "#0F172A" },

    petRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    petAvatarSmall: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#DBEAFE",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 14,
    },
    petName: { fontSize: 16, fontWeight: "600" },
    petBreed: { fontSize: 13, color: "#64748B" },
    pricePerPet: { fontSize: 16, fontWeight: "600", color: "#2563EB" },

    priceCard: {
        backgroundColor: "#2563EB",
        borderRadius: 20,
        padding: 26,
        alignItems: "center",
        marginVertical: 20,
    },
    priceLabel: { color: "#E0F2FE", fontSize: 15 },
    totalPrice: { fontSize: 48, fontWeight: "800", color: "#FFFFFF", marginVertical: 6 },
    priceNote: { color: "#E0F2FE", fontSize: 15 },

    confirmButton: {
        backgroundColor: "#0F172A",
        height: 62,
        borderRadius: 18,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
    },
    confirmButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },

    backButton: { marginTop: 20, alignItems: "center" },
    backButtonText: { color: "#64748B", fontSize: 16 },
});