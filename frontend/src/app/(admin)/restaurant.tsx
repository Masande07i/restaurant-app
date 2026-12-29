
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
import { Ionicons } from "@expo/vector-icons";
import { useAppSelector } from "../../hooks/reduxHooks";
import {
  getRestaurant,
  updateRestaurant,
} from "../../services/restaurantService";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

type Day = (typeof days)[number];

const defaultOpeningHours: Record<Day, string> = {
  Monday: "",
  Tuesday: "",
  Wednesday: "",
  Thursday: "",
  Friday: "",
  Saturday: "",
  Sunday: "",
};

export default function RestaurantScreen() {
  const token = useAppSelector((state) => state.auth.token);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryFee, setDeliveryFee] = useState("0");
  const [openingHours, setOpeningHours] =
    useState<Record<Day, string>>(defaultOpeningHours);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasRestaurant, setHasRestaurant] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loadMessage, setLoadMessage] = useState("");

  useEffect(() => {
    const loadRestaurant = async () => {
      try {
        const response = await getRestaurant();
        const restaurant = response.restaurant;

        setName(restaurant.name || "");
        setDescription(restaurant.description || "");
        setAddress(restaurant.address || "");
        setContactNumber(restaurant.contact_number || "");
        setDeliveryFee(String(restaurant.delivery_fee ?? 0));

        setOpeningHours({
          ...defaultOpeningHours,
          ...(restaurant.opening_hours || {}),
        });

        setHasRestaurant(true);
      } catch (error) {
        const message =
          error instanceof Error ? error.message.toLowerCase() : "";

        if (message.includes("not found")) {
          setLoadMessage(
            "No restaurant details found. Add your restaurant information below."
          );
        } else {
          setLoadMessage(
            "Could not load restaurant details. Please check your connection and try again."
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadRestaurant();
  }, []);

  const handleOpeningHoursChange = (day: Day, value: string) => {
    setOpeningHours((previous) => ({
      ...previous,
      [day]: value,
    }));
  };

  const handleSave = async () => {
    if (!token) {
      Alert.alert("Authentication error", "Please log in again.");
      return;
    }

    if (!name.trim() || !address.trim() || !contactNumber.trim()) {
      Alert.alert(
        "Missing information",
        "Please enter the restaurant name, address and contact number."
      );
      return;
    }

    const fee = Number(deliveryFee);

    if (!deliveryFee.trim() || !Number.isFinite(fee) || fee < 0) {
      Alert.alert(
        "Invalid delivery fee",
        "Please enter a valid delivery fee."
      );
      return;
    }

    try {
      setIsSaving(true);

      const response = await updateRestaurant(
        {
          name: name.trim(),
          description: description.trim(),
          address: address.trim(),
          contactNumber: contactNumber.trim(),
          openingHours,
          deliveryFee: fee,
        },
        token
      );

      setHasRestaurant(true);
      setIsEditing(false);
      setLoadMessage("");

      Alert.alert("Success", response.message);
    } catch (error) {
      Alert.alert(
        "Unable to save",
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D97745" />
        <Text style={styles.loadingText}>
          Loading restaurant details...
        </Text>
      </View>
    );
  }

  if (hasRestaurant && !isEditing) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.heading}>Restaurant Details</Text>
          <Text style={styles.subtitle}>
            View your restaurant information.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>

          <Text style={styles.detailLabel}>Restaurant Name</Text>
          <Text style={styles.detailValue}>{name}</Text>

          <Text style={styles.detailLabel}>Description</Text>
          <Text style={styles.detailValue}>
            {description || "No description provided"}
          </Text>

          <Text style={styles.detailLabel}>Address</Text>
          <Text style={styles.detailValue}>{address}</Text>

          <Text style={styles.detailLabel}>Contact Number</Text>
          <Text style={styles.detailValue}>{contactNumber}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Opening Hours</Text>

          {days.map((day) => (
            <View key={day} style={styles.detailDayRow}>
              <Text style={styles.dayLabel}>{day}</Text>
              <Text style={styles.detailValue}>
                {openingHours[day] || "Not set"}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Settings</Text>

          <Text style={styles.detailLabel}>Delivery Fee</Text>
          <Text style={styles.detailValue}>
            R {Number(deliveryFee).toFixed(2)}
          </Text>
        </View>

        <Pressable
          style={styles.saveButton}
          onPress={() => setIsEditing(true)}
        >
          <Ionicons name="create-outline" size={19} color="#121212" />
          <Text style={styles.saveButtonText}>Edit Restaurant Details</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.heading}>
          {hasRestaurant ? "Edit Restaurant Details" : "Add Restaurant"}
        </Text>
        <Text style={styles.subtitle}>
          Manage your restaurant information and opening hours.
        </Text>
      </View>

      {loadMessage ? (
        <Text style={styles.infoMessage}>{loadMessage}</Text>
      ) : null}

      {hasRestaurant && (
        <Pressable
          style={styles.backButton}
          onPress={() => setIsEditing(false)}
        >
          <Ionicons name="arrow-back" size={18} color="#D97745" />
          <Text style={styles.backButtonText}>Back to Details</Text>
        </Pressable>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Basic Information</Text>

        <Text style={styles.label}>Restaurant Name *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter restaurant name"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Describe your restaurant"
          placeholderTextColor="#777"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.label}>Address *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={address}
          onChangeText={setAddress}
          placeholder="Enter restaurant address"
          placeholderTextColor="#777"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        <Text style={styles.label}>Contact Number *</Text>
        <TextInput
          style={styles.input}
          value={contactNumber}
          onChangeText={setContactNumber}
          placeholder="Enter contact number"
          placeholderTextColor="#777"
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Opening Hours</Text>
        <Text style={styles.sectionDescription}>
          Enter the opening and closing times for each day.
        </Text>

        {days.map((day) => (
          <View key={day} style={styles.dayRow}>
            <Text style={styles.dayLabel}>{day}</Text>
            <TextInput
              style={styles.hoursInput}
              value={openingHours[day]}
              onChangeText={(value) =>
                handleOpeningHoursChange(day, value)
              }
              placeholder="e.g. 08:00 - 17:00"
              placeholderTextColor="#777"
            />
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Delivery Settings</Text>

        <Text style={styles.label}>Delivery Fee (R)</Text>
        <TextInput
          style={styles.input}
          value={deliveryFee}
          onChangeText={setDeliveryFee}
          placeholder="0.00"
          placeholderTextColor="#777"
          keyboardType="decimal-pad"
        />
      </View>

      <Pressable
        style={[
          styles.saveButton,
          isSaving && styles.disabledButton,
        ]}
        onPress={handleSave}
        disabled={isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="#121212" />
        ) : (
          <Text style={styles.saveButtonText}>
            {hasRestaurant ? "Save Changes" : "Save Restaurant Details"}
          </Text>
        )}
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
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#999",
    marginTop: 12,
    fontSize: 13,
  },
  header: {
    marginBottom: 25,
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 23,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#999",
    fontSize: 13,
    marginTop: 6,
  },
  infoMessage: {
    color: "#D97745",
    fontSize: 13,
    marginBottom: 15,
    lineHeight: 20,
  },
  section: {
    backgroundColor: "#1E1E1E",
    padding: 16,
    borderRadius: 12,
    marginBottom: 18,
  },
  sectionTitle: {
    color: "#F5F1E8",
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 15,
  },
  sectionDescription: {
    color: "#999",
    fontSize: 12,
    marginBottom: 15,
  },
  label: {
    color: "#F5F1E8",
    fontSize: 13,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#121212",
    borderRadius: 8,
    padding: 13,
    color: "#F5F1E8",
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#333",
  },
  textArea: {
    minHeight: 85,
  },
  dayRow: {
    marginBottom: 14,
  },
  dayLabel: {
    color: "#F5F1E8",
    fontSize: 13,
    marginBottom: 7,
  },
  hoursInput: {
    backgroundColor: "#121212",
    borderRadius: 8,
    padding: 12,
    color: "#F5F1E8",
    fontSize: 13,
    borderWidth: 1,
    borderColor: "#333",
  },
  detailLabel: {
    color: "#999",
    fontSize: 12,
    marginTop: 12,
    marginBottom: 5,
  },
  detailValue: {
    color: "#F5F1E8",
    fontSize: 14,
    lineHeight: 21,
  },
  detailDayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  saveButton: {
    backgroundColor: "#D97745",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 5,
  },
  disabledButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: "#121212",
    fontSize: 15,
    fontWeight: "bold",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  backButtonText: {
    color: "#D97745",
    fontSize: 14,
    fontWeight: "600",
  },
});