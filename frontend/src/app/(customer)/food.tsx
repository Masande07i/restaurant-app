import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import {
  fetchFoodById,
  fetchFoodCustomizations,
} from "../../store/features/foodSlice";
import { addCartItem } from "../../store/features/cartSlice";

export default function FoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const {
    selectedFood,
    isDetailsLoading,
    customizations,
    isCustomizationsLoading,
    error,
  } = useAppSelector((state) => state.foods);

  const { token, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  const { isAdding } = useAppSelector((state) => state.cart);

  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string[]>
  >({});
  const [validationMessage, setValidationMessage] = useState("");

  useEffect(() => {
    if (id) {
      dispatch(fetchFoodById(id));
      dispatch(fetchFoodCustomizations(id));
      setSelectedOptions({});
      setValidationMessage("");
    }
  }, [id, dispatch]);

  const toggleOption = (groupId: string, optionId: string) => {
    const group = customizations.find((item) => item.id === groupId);

    if (!group) return;

    const currentOptions = selectedOptions[groupId] || [];
    const alreadySelected = currentOptions.includes(optionId);

    if (alreadySelected) {
      setSelectedOptions({
        ...selectedOptions,
        [groupId]: currentOptions.filter((item) => item !== optionId),
      });
      setValidationMessage("");
      return;
    }

    if (currentOptions.length >= group.max_selections) {
      setValidationMessage(
        `You can only select ${group.max_selections} option(s) for ${group.name}.`
      );
      return;
    }

    setSelectedOptions({
      ...selectedOptions,
      [groupId]: [...currentOptions, optionId],
    });

    setValidationMessage("");
  };

  const totalPrice = () => {
    if (!selectedFood) return 0;

    let total = Number(selectedFood.price);

    customizations.forEach((group) => {
      const selected = selectedOptions[group.id] || [];

      group.options.forEach((option) => {
        if (selected.includes(option.id)) {
          total += Number(option.additional_price);
        }
      });
    });

    return total;
  };

  const validateSelections = () => {
    for (const group of customizations) {
      const selected = selectedOptions[group.id] || [];
      const minimumRequired = group.is_required
        ? Math.max(group.min_selections, 1)
        : group.min_selections;

      if (selected.length < minimumRequired) {
        setValidationMessage(
          `Please select at least ${minimumRequired} option(s) for ${group.name}.`
        );
        return false;
      }
    }

    setValidationMessage("");
    return true;
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated || !token) {
      Alert.alert(
        "Login required",
        "Please log in before adding items to your cart.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Login",
            onPress: () => router.push("/(auth)/login"),
          },
        ]
      );
      return;
    }

    if (!validateSelections()) return;

    if (!selectedFood) return;

    const customizationOptionIds = Object.values(
      selectedOptions
    ).reduce<string[]>(
      (allOptions, groupOptions) => allOptions.concat(groupOptions),
      []
    );

    try {
      await dispatch(
        addCartItem({
          data: {
            foodId: selectedFood.id,
            quantity: 1,
            customizationOptionIds,
          },
          token,
        })
      ).unwrap();

      Alert.alert(
        "Added to cart",
        `${selectedFood.name} was added to your cart successfully.`
      );
    } catch (error) {
      Alert.alert(
        "Unable to add item",
        typeof error === "string"
          ? error
          : "Something went wrong. Please try again."
      );
    }
  };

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

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Customise your meal</Text>

        {isCustomizationsLoading ? (
          <ActivityIndicator size="small" color="#D97745" />
        ) : customizations.length === 0 ? (
          <Text style={styles.description}>
            No customisations available for this item.
          </Text>
        ) : (
          customizations.map((group) => (
            <View key={group.id} style={styles.customizationGroup}>
              <Text style={styles.groupName}>{group.name}</Text>

              <Text style={styles.groupDescription}>
                {group.is_required ? "Required" : "Optional"} · Choose{" "}
                {group.min_selections} to {group.max_selections}
              </Text>

              {group.options.map((option) => {
                const isSelected = (
                  selectedOptions[group.id] || []
                ).includes(option.id);

                return (
                  <Pressable
                    key={option.id}
                    style={[
                      styles.option,
                      isSelected && styles.selectedOption,
                    ]}
                    onPress={() => toggleOption(group.id, option.id)}
                    disabled={!option.is_available}
                  >
                    <View style={styles.optionLeft}>
                      <Ionicons
                        name={
                          isSelected
                            ? "checkbox"
                            : "square-outline"
                        }
                        size={22}
                        color={isSelected ? "#D97745" : "#999"}
                      />

                      <Text style={styles.optionName}>
                        {option.name}
                        {!option.is_available ? " (Unavailable)" : ""}
                      </Text>
                    </View>

                    <Text style={styles.optionPrice}>
                      {Number(option.additional_price) > 0
                        ? `+ R ${Number(option.additional_price).toFixed(2)}`
                        : "Included"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))
        )}

        {validationMessage ? (
          <Text style={styles.validationMessage}>
            {validationMessage}
          </Text>
        ) : null}

        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total price</Text>

          <Text style={styles.totalPrice}>
            R {totalPrice().toFixed(2)}
          </Text>
        </View>

        <Pressable
          style={[
            styles.addButton,
            (isAdding || isCustomizationsLoading) &&
              styles.disabledButton,
          ]}
          onPress={handleAddToCart}
          disabled={isAdding || isCustomizationsLoading}
        >
          {isAdding ? (
            <ActivityIndicator color="#121212" />
          ) : (
            <Text style={styles.addButtonText}>Add to Cart</Text>
          )}
        </Pressable>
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
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#121212",
    padding: 20,
  },
  image: {
    width: "100%",
    height: 280,
  },
  imagePlaceholder: {
    width: "100%",
    height: 280,
    backgroundColor: "#252525",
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
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 10,
  },
  price: {
    color: "#D97745",
    fontSize: 22,
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: "#333",
    marginVertical: 20,
  },
  sectionTitle: {
    color: "#F5F1E8",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 12,
  },
  description: {
    color: "#999",
    fontSize: 15,
    lineHeight: 23,
  },
  errorText: {
    color: "#F5F1E8",
    fontSize: 16,
    textAlign: "center",
  },
  customizationGroup: {
    marginBottom: 22,
  },
  groupName: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 5,
  },
  groupDescription: {
    color: "#999",
    fontSize: 13,
    marginBottom: 10,
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    padding: 14,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#1E1E1E",
  },
  selectedOption: {
    borderColor: "#D97745",
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  optionName: {
    color: "#F5F1E8",
    fontSize: 14,
  },
  optionPrice: {
    color: "#D97745",
    fontSize: 14,
    fontWeight: "600",
  },
  validationMessage: {
    color: "#E57373",
    fontSize: 14,
    marginBottom: 15,
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#333",
    paddingTop: 18,
    marginTop: 10,
  },
  totalLabel: {
    color: "#F5F1E8",
    fontSize: 18,
    fontWeight: "600",
  },
  totalPrice: {
    color: "#D97745",
    fontSize: 22,
    fontWeight: "bold",
  },
  addButton: {
    backgroundColor: "#D97745",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 25,
    marginBottom: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  addButtonText: {
    color: "#121212",
    fontSize: 16,
    fontWeight: "bold",
  },
});
