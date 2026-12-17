
import { StyleSheet, Text, View } from "react-native";

interface AdminPlaceholderProps {
  title: string;
  description: string;
}

export default function AdminPlaceholder({
  title,
  description,
}: AdminPlaceholderProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  title: {
    color: "#F5F1E8",
    fontSize: 23,
    fontWeight: "bold",
    marginBottom: 10,
  },
  description: {
    color: "#999",
    fontSize: 14,
    textAlign: "center",
  },
});
