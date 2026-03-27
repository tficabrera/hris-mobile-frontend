import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import { useNavigation, useRoute } from "@react-navigation/native";
import { MobileRoleMenu } from "../components/MobileRoleMenu";

export function EmployeeOnboardingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "Employee", email: "", role: "employee" };

  const onboardingSteps = [
    "Complete necessary documentation and forms",
    "Upload required documents with validation",
    "Review and acknowledge company policies",
    "Request necessary equipment and resources",
  ];

  return (
    <SafeAreaView style={styles.container}>
      <MobileRoleMenu
        role="employee"
        userName={session.name}
        email={session.email}
        activeScreen="Onboarding"
        navigation={navigation}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <View style={styles.iconBg}>
              <Ionicons name="star-outline" size={40} color="#3B82F6" />
            </View>

          </View>

          <Text style={styles.title}>Congratulations!</Text>
          <Text style={styles.subtitle}>
            Welcome to the team! We're excited to have you on board. Let's get you
            started with the onboarding process.
          </Text>

          <View style={styles.expectSection}>
            <Text style={styles.expectTitle}>What to expect:</Text>
            {onboardingSteps.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                <View style={styles.dot} />
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          <Pressable
            style={styles.button}
            onPress={() => {
              navigation.navigate("EmployeeOnboardingProcess", { session });
            }}
          >
            <Text style={styles.buttonText}>Start Onboarding Process</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    padding: 24,
    flexGrow: 1,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
  },
  expectSection: {
    width: "100%",
    backgroundColor: "#F0F7FF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
  },
  expectTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E3A8A",
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#3B82F6",
    marginTop: 8,
    marginRight: 12,
  },
  stepText: {
    fontSize: 14,
    color: "#475569",
    flex: 1,
    lineHeight: 20,
  },
  button: {
    backgroundColor: "#0F172A",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
