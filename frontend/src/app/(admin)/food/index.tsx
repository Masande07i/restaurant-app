
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAppSelector } from "../../../hooks/reduxHooks";
import {
  getAdminFoods,
  updateAdminFoodAvailability,
  deleteAdminFood,
} from "../../../services/foodService";
import type { Food } from "../../../services/foodService";

export default function FoodScreen() {
  const router = useRouter();
  const token = useAppSelector((state) => state.auth.token);

  const [foods, setFoods] = useState<Food[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFoods = useCallback(async () => {
    if (!token) {
      setError("Please log in again.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const data = await getAdminFoods(token);
      setFoods(data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load food items."
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadFoods();
    }, [loadFoods])
  );

  const handleAvailability = async (food: Food) => {
    if (!token) {
      Alert.alert("Authentication error", "Please log in again.");
      return;
    }

    try {
      await updateAdminFoodAvailability(
        food.id,
        !food.is_available,
        token
      );
      await loadFoods();
    } catch (error) {
      Alert.alert(
        "Unable to update food",
        error instanceof Error ? error.message : "Something went wrong."
      );
    }
  };

  const handleDelete = (food: Food) => {
    if (!token) {
      Alert.alert("Authentication error", "Please log in again.");
      return;
    }

    Alert.alert(
      "Delete food item",
      `Are you sure you want to delete "${food.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAdminFood(food.id, token);
              await loadFoods();
            } catch (error) {
              Alert.alert(
                "Unable to delete food",
                error instanceof Error
                  ? error.message
                  : "Something went wrong."
              );
            }
          },
        },
      ]
    );
  };

  const handleEdit = (food: Food) => {
    router.push({
      pathname: "/(admin)/food/[id]",
      params: { id: food.id },
    });
  };

  const handleAdd = () => {
    router.push("/(admin)/food/add");
  };

  const renderFood = ({ item }: { item: Food }) => (
    <View style={styles.foodCard}>
      <View style={styles.imageContainer}>
        {item.image_url ? (
          <Image
            source={{ uri: item.image_url }}
            style={styles.foodImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="fast-food-outline" size={32} color="#777" />
          </View>
        )}
      </View>

      <View style={styles.foodInfo}>
        <Text style={styles.foodName}>{item.name}</Text>

        <Text style={styles.category}>
          {item.category_name || "Uncategorised"}
        </Text>

        <Text style={styles.description} numberOfLines={2}>
          {item.description || "No description"}
        </Text>

        <Text style={styles.price}>
          R{Number(item.price).toFixed(2)}
        </Text>

        <Text
          style={[
            styles.status,
            item.is_available ? styles.available : styles.unavailable,
          ]}
        >
          {item.is_available ? "Available" : "Unavailable"}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.iconButton}
          onPress={() => handleEdit(item)}
        >
          <Ionicons name="create-outline" size={21} color="#D97745" />
        </Pressable>

        <Pressable
          style={styles.iconButton}
          onPress={() => handleAvailability(item)}
        >
          <Ionicons
            name={item.is_available ? "eye-off-outline" : "eye-outline"}
            size={21}
            color="#F5F1E8"
          />
        </Pressable>

        <Pressable
          style={styles.iconButton}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash-outline" size={21} color="#E05A5A" />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Food Management</Text>
          <Text style={styles.subtitle}>
            Manage your restaurant food items.
          </Text>
        </View>

        <Pressable style={styles.addButton} onPress={handleAdd}>
          <Ionicons name="add" size={21} color="#121212" />
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      {isLoading && foods.length === 0 ? (
        <ActivityIndicator
          size="large"
          color="#D97745"
          style={styles.loader}
        />
      ) : error && foods.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={loadFoods}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={foods}
          keyExtractor={(item) => item.id}
          renderItem={renderFood}
          refreshing={isLoading}
          onRefresh={loadFoods}
          contentContainerStyle={
            foods.length === 0 ? styles.emptyList : styles.list
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="fast-food-outline" size={45} color="#777" />
              <Text style={styles.emptyTitle}>No food items yet</Text>
              <Text style={styles.emptyText}>
                Add your first food item to get started.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 23,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#999",
    fontSize: 13,
    marginTop: 6,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D97745",
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 9,
    gap: 4,
  },
  addButtonText: {
    color: "#121212",
    fontWeight: "bold",
  },
  list: {
    paddingBottom: 30,
  },
  foodCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  imageContainer: {
    width: 85,
    height: 85,
    borderRadius: 10,
    overflow: "hidden",
    marginRight: 12,
  },
  foodImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    backgroundColor: "#292929",
    justifyContent: "center",
    alignItems: "center",
  },
  foodInfo: {
    flex: 1,
    marginRight: 5,
  },
  foodName: {
    color: "#F5F1E8",
    fontSize: 15,
    fontWeight: "bold",
  },
  category: {
    color: "#D97745",
    fontSize: 12,
    marginTop: 5,
  },
  description: {
    color: "#999",
    fontSize: 12,
    marginTop: 5,
  },
  price: {
    color: "#F5F1E8",
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 8,
  },
  status: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
  },
  available: {
    color: "#75C995",
  },
  unavailable: {
    color: "#E09A68",
  },
  actions: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconButton: {
    padding: 6,
  },
  loader: {
    marginTop: 60,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  emptyTitle: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 15,
  },
  emptyText: {
    color: "#999",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
  },
  errorText: {
    color: "#E05A5A",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#D97745",
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  retryText: {
    color: "#121212",
    fontWeight: "bold",
  },
});
