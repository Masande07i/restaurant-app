
import { useEffect } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import { fetchCategories } from "../../store/features/categorySlice";

export default function HomeScreen() {
  const dispatch = useAppDispatch();

  const { categories, isLoading, error } = useAppSelector(
    (state) => state.categories
  );

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>Restaurant App</Text>
          <Text style={styles.subtitle}>Good food, good mood.</Text>
        </View>

        <Ionicons
          name="notifications-outline"
          size={25}
          color="#F5F1E8"
        />
      </View>

      <Text style={styles.heading}>
        What would you like{"\n"}to eat today?
      </Text>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for meals..."
          placeholderTextColor="#888"
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <Text style={styles.seeAll}>See all</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="small" color="#D97745" />
      ) : error ? (
        <View style={styles.emptySection}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : categories.length === 0 ? (
        <View style={styles.emptySection}>
          <Text style={styles.emptyText}>
            No food categories available.
          </Text>
        </View>
      ) : (
        <View style={styles.categoriesContainer}>
          {categories.map((category) => (
            <View key={category.id} style={styles.categoryCard}>
              <Text style={styles.categoryName}>
                {category.name}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Popular Meals</Text>
        <Text style={styles.seeAll}>See all</Text>
      </View>

      <View style={styles.emptySection}>
        <Text style={styles.emptyText}>
          Popular meals will appear here.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    padding: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    color: "#D97745",
    fontSize: 23,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#999",
    fontSize: 13,
    marginTop: 5,
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 29,
    fontWeight: "bold",
    lineHeight: 38,
    marginTop: 35,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginTop: 25,
  },
  searchInput: {
    flex: 1,
    color: "#F5F1E8",
    padding: 15,
    fontSize: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 35,
    marginBottom: 15,
  },
  sectionTitle: {
    color: "#F5F1E8",
    fontSize: 19,
    fontWeight: "bold",
  },
  seeAll: {
    color: "#D97745",
    fontSize: 13,
  },
  emptySection: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 25,
    alignItems: "center",
  },
  emptyText: {
    color: "#999",
    fontSize: 13,
  },
  errorText: {
    color: "#D97745",
    fontSize: 13,
  },
  categoriesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoryCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  categoryName: {
    color: "#F5F1E8",
    fontSize: 14,
    fontWeight: "600",
  },
});
