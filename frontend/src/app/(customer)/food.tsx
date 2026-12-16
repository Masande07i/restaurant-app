
import { useEffect } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import { fetchFoodById } from "../../store/features/foodSlice";

export default function FoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const { selectedFood, isDetailsLoading, error } = useAppSelector(
    (state) => state.foods
  );

  useEffect(() => {
    if (id) {
      dispatch(fetchFoodById(id));
    }
  }, [id, dispatch]);

  if (isDetailsLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#D97745" />
      </View>
    );
  }

  if (error || !selectedFood) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          {error || "Food item not found."}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {selectedFood.image_url ? (
        <Image
          source={{ uri: selectedFood.image_url }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="fast-food-outline" size={60} color="#999" />
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.category}>
          {selectedFood.category_name}
        </Text>

        <Text style={styles.name}>{selectedFood.name}</Text>

        <Text style={styles.price}>
          R {Number(selectedFood.price).toFixed(2)}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Description</Text>

        <Text style={styles.description}>
          {selectedFood.description}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  center: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  image: {
    width: "100%",
    height: 280,
  },
  imagePlaceholder: {
    height: 280,
    backgroundColor: "#292929",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: 20,
  },
  category: {
    color: "#D97745",
    fontSize: 14,
    marginBottom: 8,
  },
  name: {
    color: "#F5F1E8",
    fontSize: 27,
    fontWeight: "bold",
  },
  price: {
    color: "#D97745",
    fontSize: 21,
    fontWeight: "bold",
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#333",
    marginVertical: 25,
  },
  sectionTitle: {
    color: "#F5F1E8",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  description: {
    color: "#999",
    fontSize: 15,
    lineHeight: 23,
  },
  errorText: {
    color: "#D97745",
    fontSize: 15,
    textAlign: "center",
  },
});
