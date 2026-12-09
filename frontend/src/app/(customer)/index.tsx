import { StyleSheet, Text, View } from "react-native";

export default function CustomerHomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Restaurant App</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    color: "#F5F1E8",
    fontSize: 22,
    fontWeight: "bold",
  },
});