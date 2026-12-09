import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";

import { useAppDispatch } from "../../hooks/reduxHooks"
import { login } from "../../store/features/authThunks";
import {
  loginSchema,
  LoginFormData,
} from "../../utils/authValidation"

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [error, setError] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError("");

      const response = await dispatch(login(data)).unwrap();

      if (response.user.role === "admin") {
        router.replace("/(admin)" as any);
      } else {
        router.replace("/(customer)/home" as any);
      }
    } catch (err) {
      setError(
        typeof err === "string" ? err : "Unable to log in"
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.logo}>Restaurant App</Text>

        <Text style={styles.heading}>Welcome back</Text>
        <Text style={styles.subtitle}>
          Sign in to continue
        </Text>

        <View style={styles.form}>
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
            <Text style={styles.errorText}>
              {errors.email.message}
            </Text>
          )}

          <Text style={styles.label}>Password</Text>

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#888"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          {errors.password && (
            <Text style={styles.errorText}>
              {errors.password.message}
            </Text>
          )}

          {error !== "" && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          <Pressable
            style={styles.button}
            onPress={() => handleSubmit(onSubmit)()}
          >
            <Text style={styles.buttonText}>Sign In</Text>
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Don't have an account?
            </Text>

            <Pressable
              onPress={() =>
                router.push("/(auth)/register" as any)
              }
            >
              <Text style={styles.link}>Register</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
  },
  content: {
    padding: 24,
  },
  logo: {
    color: "#D97745",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 35,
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
    marginBottom: 32,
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
  errorText: {
    color: "#FF6B6B",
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
