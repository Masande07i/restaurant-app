
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { fetchAdminCategories } from "../../../store/features/categorySlice";
import {
  getFoodById,
  updateAdminFood,
} from "../../../services/foodService";

export default function EditFoodScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = useLocalSearchParams<{ id: string }>();

  const {
    adminCategories,
    adminIsLoading: categoriesLoading,
    adminError: categoriesError,
  } = useAppSelector((state) => state.categories);

  const token = useAppSelector((state) => state.auth.token);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(fetchAdminCategories(token));
    }
  }, [dispatch, token]);

  useEffect(() => {
    const loadFood = async () => {
      if (!id) {
        Alert.alert("Error", "Food item ID is missing.");
        router.back();
        return;
      }

      try {
        setLoading(true);

        const food = await getFoodById(id);

        setName(food.name);
        setDescription(food.description || "");
        setPrice(String(food.price));
        setImageUrl(food.image_url || "");
        setCategoryId(food.category_id);
      } catch (error) {
        Alert.alert(
          "Unable to load food",
          error instanceof Error
            ? error.message
            : "Something went wrong.",
          [{ text: "OK", onPress: () => router.back() }]
        );
      } finally {
        setLoading(false);
      }
    };

    loadFood();
  }, [id, router]);

  const handleSubmit = async () => {
    if (!name.trim() || !categoryId || !price.trim()) {
      Alert.alert(
        "Missing information",
        "Please enter the food name, category and price."
      );
      return;
    }

    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      Alert.alert(
        "Invalid price",
        "Please enter a valid price greater than zero."
      );
      return;
    }

    if (!token) {
      Alert.alert("Authentication error", "Please log in again.");
      return;
    }

    if (!id) {
      Alert.alert("Error", "Food item ID is missing.");
      return;
    }

    try {
      setSaving(true);

      await updateAdminFood(
        id,
        {
          categoryId,
          name: name.trim(),
          description: description.trim(),
          price: parsedPrice,
          imageUrl: imageUrl.trim(),
        },
        token
      );

      Alert.alert("Success", "Food item updated successfully.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Unable to update food",
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D97745" />
        <Text style={styles.loadingText}>Loading food item...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.heading}>Edit Food Item</Text>
      <Text style={styles.subtitle}>
        Update the details of this menu item.
      </Text>

      <Text style={styles.label}>Food Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter food name"
        placeholderTextColor="#777"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Describe the food"
        placeholderTextColor="#777"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Text style={styles.label}>Price (R) *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter price"
        placeholderTextColor="#777"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>Image URL</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter image URL"
        placeholderTextColor="#777"
        value={imageUrl}
        onChangeText={setImageUrl}
        autoCapitalize="none"
      />

      <Text style={styles.label}>Category *</Text>

      {categoriesLoading ? (
        <ActivityIndicator color="#D97745" />
      ) : categoriesError ? (
        <View>
          <Text style={styles.errorText}>{categoriesError}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => {
              if (token) {
                dispatch(fetchAdminCategories(token));
              }
            }}
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.categoryContainer}>
          {adminCategories
            .filter(
              (category) =>
                category.is_active || category.id === categoryId
            )
            .map((category) => (
              <Pressable
                key={category.id}
                style={[
                  styles.categoryButton,
                  categoryId === category.id &&
                    styles.selectedCategory,
                ]}
                onPress={() => setCategoryId(category.id)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    categoryId === category.id &&
                      styles.selectedCategoryText,
                  ]}
                >
                  {category.name}
                  {!category.is_active ? " (Inactive)" : ""}
                </Text>
              </Pressable>
            ))}
        </View>
      )}

      <Pressable
        style={[styles.submitButton, saving && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#121212" />
        ) : (
          <Text style={styles.submitText}>Save Changes</Text>
        )}
      </Pressable>

      <Pressable
        style={styles.cancelButton}
        onPress={() => router.back()}
      >
        <Text style={styles.cancelText}>Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#999",
    marginTop: 12,
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    color: "#999",
    fontSize: 14,
    marginBottom: 25,
  },
  label: {
    color: "#F5F1E8",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 9,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#1E1E1E",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 10,
    padding: 14,
    color: "#F5F1E8",
    fontSize: 14,
  },
  multiline: {
    height: 100,
    textAlignVertical: "top",
  },
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoryButton: {
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  selectedCategory: {
    backgroundColor: "#D97745",
    borderColor: "#D97745",
  },
  categoryText: {
    color: "#F5F1E8",
    fontSize: 13,
  },
  selectedCategoryText: {
    color: "#121212",
    fontWeight: "bold",
  },
  submitButton: {
    backgroundColor: "#D97745",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitText: {
    color: "#121212",
    fontWeight: "bold",
    fontSize: 15,
  },
  cancelButton: {
    alignItems: "center",
    padding: 15,
    marginTop: 8,
  },
  cancelText: {
    color: "#999",
    fontSize: 14,
  },
  errorText: {
    color: "#E57373",
    fontSize: 13,
  },
  retryButton: {
    marginTop: 10,
    alignSelf: "flex-start",
  },
  retryText: {
    color: "#D97745",
    fontWeight: "bold",
  },
});
