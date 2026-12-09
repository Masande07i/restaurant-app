
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";

import { useAppDispatch } from "../../hooks/reduxHooks"
import { register } from "../../store/features/authThunks"
import {
  registerSchema,
  RegisterFormData,
} from "../../utils/authValidation"

export default function RegisterScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      surname: "",
      email: "",
      password: "",
      contactNumber: "",
      address: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setError("");
      setSuccess("");

      const response = await dispatch(register(data)).unwrap();

      setSuccess(response.message || "Registration successful");

      router.replace("/(auth)/login" as any);
    } catch (err) {
      setError(
        typeof err === "string" ? err : "Unable to register"
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>Restaurant App</Text>

        <Text style={styles.heading}>Create account</Text>

        <Text style={styles.subtitle}>
          Register to start ordering your favourite meals.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>First name</Text>
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Enter your first name"
                placeholderTextColor="#888"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.firstName && (
            <Text style={styles.errorText}>{errors.firstName.message}</Text>
          )}

          <Text style={styles.label}>Surname</Text>
          <Controller
            control={control}
            name="surname"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Enter your surname"
                placeholderTextColor="#888"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.surname && (
            <Text style={styles.errorText}>{errors.surname.message}</Text>
          )}

          <Text style={styles.label}>Email address</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#888"
                keyboardType="email-address"
                autoCapitalize="none"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.email && (
            <Text style={styles.errorText}>{errors.email.message}</Text>
          )}

          <Text style={styles.label}>Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Create a password"
                placeholderTextColor="#888"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.password && (
            <Text style={styles.errorText}>{errors.password.message}</Text>
          )}

          <Text style={styles.label}>Contact number</Text>
          <Controller
            control={control}
            name="contactNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Enter your contact number"
                placeholderTextColor="#888"
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.contactNumber && (
            <Text style={styles.errorText}>
              {errors.contactNumber.message}
            </Text>
          )}

          <Text style={styles.label}>Address</Text>
          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[styles.input, styles.addressInput]}
                placeholder="Enter your address"
                placeholderTextColor="#888"
                multiline
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
          {errors.address && (
            <Text style={styles.errorText}>{errors.address.message}</Text>
          )}

          {error !== "" && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          {success !== "" && (
            <Text style={styles.successText}>{success}</Text>
          )}

          <Pressable
            style={styles.button}
            onPress={() => handleSubmit(onSubmit)()}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#121212" />
            ) : (
              <Text style={styles.buttonText}>Create Account</Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Already have an account?
            </Text>

            <Pressable onPress={() => router.replace("/(auth)/login" as any)}>
              <Text style={styles.link}>Sign in</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  logo: {
    color: "#D97745",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
  },
  heading: {
    color: "#F5F1E8",
    fontSize: 30,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#999",
    fontSize: 15,
    marginTop: 8,
    marginBottom: 25,
  },
  form: {
    gap: 12,
  },
  label: {
    color: "#F5F1E8",
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#1E1E1E",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 10,
    padding: 15,
    color: "#F5F1E8",
    fontSize: 15,
  },
  addressInput: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 13,
  },
  successText: {
    color: "#4CAF50",
    fontSize: 13,
  },
  button: {
    backgroundColor: "#D97745",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: {
    color: "#121212",
    fontSize: 16,
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 5,
    marginTop: 20,
  },
  footerText: {
    color: "#999",
  },
  link: {
    color: "#D97745",
    fontWeight: "bold",
  },
});
