
import { useCallback } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { fetchAdminCategories } from "../../../store/features/categorySlice";
import {
  deleteCategory,
  updateCategoryStatus,
} from "../../../services/categoryService";

export default function CategoriesScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const {
    adminCategories,
    adminIsLoading,
    adminError,
  } = useAppSelector((state) => state.categories);

  const token = useAppSelector((state) => state.auth.token);

  const loadCategories = useCallback(() => {
    if (token) {
      dispatch(fetchAdminCategories(token));
    }
  }, [dispatch, token]);

  useFocusEffect(loadCategories);

  const handleStatusChange = async (
    id: string,
    isActive: boolean
  ) => {
    if (!token) {
      Alert.alert("Authentication error", "Please log in again.");
      return;
    }

    try {
      await updateCategoryStatus(id, !isActive, token);
      loadCategories();
    } catch (error) {
      Alert.alert(
        "Unable to update category",
        error instanceof Error ? error.message : "Something went wrong."
      );
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (!token) {
      Alert.alert("Authentication error", "Please log in again.");
      return;
    }

    Alert.alert(
      "Delete category",
      `Are you sure you want to delete "${name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCategory(id, token);
              loadCategories();
            } catch (error) {
              Alert.alert(
                "Unable to delete category",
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

  const handleEdit = (category: (typeof adminCategories)[number]) => {
    router.push({
      pathname: "/(admin)/categories/add",
      params: {
        categoryId: category.id,
        name: category.name,
        description: category.description ?? "",
        imageUrl: category.image_url ?? "",
      },
    });
  };

  const handleAdd = () => {
    router.push("/(admin)/categories/add");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Categories</Text>
          <Text style={styles.subtitle}>
            Manage your restaurant food categories.
          </Text>
        </View>

        <Pressable style={styles.addButton} onPress={handleAdd}>
          <Ionicons name="add" size={21} color="#121212" />
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      {adminIsLoading && adminCategories.length === 0 ? (
        <ActivityIndicator
          size="large"
          color="#D97745"
          style={styles.loader}
        />
      ) : adminError && adminCategories.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>{adminError}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={loadCategories}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={adminCategories}
          keyExtractor={(item) => item.id}
          refreshing={adminIsLoading}
          onRefresh={loadCategories}
          contentContainerStyle={
            adminCategories.length === 0
              ? styles.emptyList
              : styles.list
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="file-tray-outline"
                size={45}
                color="#777"
              />

              <Text style={styles.emptyTitle}>No categories yet</Text>

              <Text style={styles.emptyText}>
                Add your first food category to get started.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.categoryCard}>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{item.name}</Text>

                <Text style={styles.description}>
                  {item.description || "No description"}
                </Text>

                <Text
                  style={[
                    styles.status,
                    item.is_active ? styles.active : styles.inactive,
                  ]}
                >
                  {item.is_active ? "Active" : "Inactive"}
                </Text>
              </View>

              <View style={styles.actions}>
                <Pressable
                  style={styles.iconButton}
                  onPress={() => handleEdit(item)}
                >
                  <Ionicons
                    name="create-outline"
                    size={21}
                    color="#D97745"
                  />
                </Pressable>

                <Pressable
                  style={styles.iconButton}
                  onPress={() =>
                    handleStatusChange(item.id, item.is_active)
                  }
                >
                  <Ionicons
                    name={
                      item.is_active
                        ? "eye-off-outline"
                        : "eye-outline"
                    }
                    size={21}
                    color="#F5F1E8"
                  />
                </Pressable>

                <Pressable
                  style={styles.iconButton}
                  onPress={() => handleDelete(item.id, item.name)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={21}
                    color="#E05A5A"
                  />
                </Pressable>
              </View>
            </View>
          )}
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
    fontSize: 25,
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
  categoryCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryInfo: {
    flex: 1,
    marginRight: 10,
  },
  categoryName: {
    color: "#F5F1E8",
    fontSize: 16,
    fontWeight: "bold",
  },
  description: {
    color: "#999",
    fontSize: 13,
    marginTop: 5,
  },
  status: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 9,
  },
  active: {
    color: "#75C995",
  },
  inactive: {
    color: "#E09A68",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    padding: 7,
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
