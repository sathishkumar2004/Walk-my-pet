import React from "react";
import { Stack } from "expo-router";

export default function AdminLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: "#2563EB",
                },
                headerTintColor: "#FFFFFF",
                headerTitleStyle: {
                    fontWeight: "800",
                    fontSize: 18,
                },
                headerBackTitleVisible: false,
                headerShadowVisible: false,
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    title: "Admin Dashboard",
                }}
            />
            <Stack.Screen
                name="services"
                options={{
                    title: "Manage Services",
                }}
            />
            <Stack.Screen
                name="service-form"
                options={{
                    title: "Configure Service",
                }}
            />
            <Stack.Screen
                name="bookings"
                options={{
                    title: "Moderate Bookings",
                }}
            />
        </Stack>
    );
}
