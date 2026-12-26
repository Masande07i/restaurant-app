
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { fetchCategories } from "../../../store/features/categorySlice";
import {
  createCategory,
  updateCategory,
} from "../../../services/categoryService";

export default function AddCategoryScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const params = useLocalSearchParams<{
    categoryId?: string;
    name?: string;
    description?: string;
    imageUrl?: string;
  }>();

  const isEditing = Boolean(params.categoryId);

  const token = useAppSelector((state) => state.auth.token);

  const [name, setName] = useState(params.name ?? "");
  const [description, setDescription] = useState(
    params.description ?? ""
  );
  const [imageUrl, setImageUrl] = useState(params.imageUrl ?? "");
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  const handleSubmit = async () => {
    setMessage("");
    setMessageType("");

    if (!name.trim()) {
      setMessage("Please enter a category name.");
      setMessageType("error");
      return;
    }

    if (!token) {
      setMessage("Authentication error. Please log in again.");
      setMessageType("error");
      return;
    }

    const data = {
      name: name.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim(),
    };

    try {
      setSaving(true);

      if (isEditing && params.categoryId) {
        await updateCategory(params.categoryId, data, token);
      } else {
        await createCategory(data, token);
      }

      await dispatch(fetchCategories()).unwrap();

      setMessage(
        isEditing
          ? "Category updated successfully."
          : "Category created successfully."
      );
      setMessageType("success");

      setTimeout(() => {
        router.back();
      }, 1200);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>
        {isEditing ? "Edit Category" : "Add Category"}
      </Text>

      <Text style={styles.subtitle}>
        {isEditing
          ? "Update the details of this category."
          : "Create a new food category for your menu."}
      </Text>

      <Text style={styles.label}>Category Name *</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter category name"
        placeholderTextColor="#777"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Description</Text>

      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Enter category description"
        placeholderTextColor="#777"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Text style={styles.label}>Image URL</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter image URL"
        placeholderTextColor="#777"
        value={imageUrl}
        onChangeText={setImageUrl}
        autoCapitalize="none"
        keyboardType="url"
      />

      {message !== "" && (
        <Text
          style={[
            styles.message,
            messageType === "success"
              ? styles.successMessage
              : styles.errorMessage,
          ]}
        >
          {message}
        </Text>
      )}

      <Pressable
        style={[
          styles.submitButton,
          saving && styles.disabledButton,
        ]}
        onPress={handleSubmit}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#121212" />
        ) : (
          <Text style={styles.submitText}>
            {isEditing ? "Save Changes" : "Create Category"}
          </Text>
        )}
      </Pressable>

      <Pressable
        style={styles.cancelButton}
        onPress={() => router.back()}
        disabled={saving}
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
    height: 110,
    textAlignVertical: "top",
  },
  message: {
    fontSize: 14,
    marginTop: 18,
    textAlign: "center",
  },
  successMessage: {
    color: "#75C995",
  },
  errorMessage: {
    color: "#E05A5A",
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
});
