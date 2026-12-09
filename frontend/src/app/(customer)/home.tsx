import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function HomeScreen() {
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

      <View style={styles.emptySection}>
        <Text style={styles.emptyText}>
          Food categories will appear here.
        </Text>
      </View>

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
});
