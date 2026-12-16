
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Food } from "../services/foodService";

interface FoodCardProps {
  food: Food;
  onPress: () => void;
}

export default function FoodCard({ food, onPress }: FoodCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      {food.image_url ? (
        <Image
          source={{ uri: food.image_url }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="fast-food-outline" size={35} color="#999" />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name}>{food.name}</Text>

        <Text style={styles.category}>{food.category_name}</Text>

        <Text style={styles.description} numberOfLines={2}>
          {food.description}
        </Text>

        <Text style={styles.price}>
          R {Number(food.price).toFixed(2)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 14,
    overflow: "hidden",
  },
  pressed: {
    opacity: 0.8,
  },
  image: {
    width: "100%",
    height: 180,
  },
  imagePlaceholder: {
    height: 180,
    backgroundColor: "#292929",
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    padding: 15,
  },
  name: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "bold",
  },
  category: {
    color: "#D97745",
    fontSize: 12,
    marginTop: 5,
  },
  description: {
    color: "#999",
    fontSize: 13,
    marginTop: 8,
    lineHeight: 19,
  },
  price: {
    color: "#F5F1E8",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 12,
  },
});
