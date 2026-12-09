import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const tabIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: "home-outline",
  cart: "cart-outline",
  orders: "receipt-outline",
  profile: "person-outline",
};

export default function CustomerLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#D97745",
        tabBarInactiveTintColor: "#888",
        tabBarStyle: {
          backgroundColor: "#1E1E1E",
          borderTopColor: "#333",
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={tabIcons[route.name] || "ellipse-outline"}
            size={size}
            color={String(color)}
          />
        ),
      })}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Home" }}
      />

      <Tabs.Screen
        name="cart"
        options={{ title: "Cart" }}
      />

      <Tabs.Screen
        name="orders"
        options={{ title: "Orders" }}
      />

      <Tabs.Screen
        name="profile"
        options={{ title: "Profile" }}
      />
    </Tabs>
  );
}
