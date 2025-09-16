import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const API_CONFIG = {
  baseUrl: 'https://api.vlenseg.com',
  apiKey: 'Hff86hzydJB553G5v48g7k4mTDYIzgCyrdFAXpyk',
  tenancyName: 'Lime',
};

export default function SetupScreen() {
  console.log('⚙️ SetupScreen: Component initialized');

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.section}>
        <ThemedText type="title">⚙️ VLens POC Setup</ThemedText>
        <ThemedText style={styles.description}>
          Configuration and technical details for the VLens integration
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">🔧 API Configuration</ThemedText>
        <View style={styles.configItem}>
          <Text style={styles.configLabel}>Base URL:</Text>
          <Text style={styles.configValue}>{API_CONFIG.baseUrl}</Text>
        </View>
        <View style={styles.configItem}>
          <Text style={styles.configLabel}>API Key:</Text>
          <Text style={styles.configValue}>Hff86hzydJB553G5v48g7k4mTDYIzgCyrdFAXpyk</Text>
        </View>
        <View style={styles.configItem}>
          <Text style={styles.configLabel}>Tenancy:</Text>
          <Text style={styles.configValue}>{API_CONFIG.tenancyName}</Text>
        </View>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">📱 SDK Information</ThemedText>
        <View style={styles.configItem}>
          <Text style={styles.configLabel}>VLens SDK:</Text>
          <Text style={styles.configValue}>react-native-vlens@0.3.0</Text>
        </View>
        <View style={styles.configItem}>
          <Text style={styles.configLabel}>Expo SDK:</Text>
          <Text style={styles.configValue}>~54.0.7</Text>
        </View>
        <View style={styles.configItem}>
          <Text style={styles.configLabel}>React Native:</Text>
          <Text style={styles.configValue}>0.81.4</Text>
        </View>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">🔑 Authentication Flow</ThemedText>
        <Text style={styles.flowStep}>1. Phone number + password entry</Text>
        <Text style={styles.flowStep}>2. OTP request via SMS</Text>
        <Text style={styles.flowStep}>3. OTP verification</Text>
        <Text style={styles.flowStep}>4. Real access token generation</Text>
        <Text style={styles.flowStep}>5. VLens SDK initialization with token</Text>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">🎯 VLens Features</ThemedText>
        <Text style={styles.feature}>✅ Liveness Detection</Text>
        <Text style={styles.feature}>✅ National ID Scanning (Front & Back)</Text>
        <Text style={styles.feature}>✅ OCR Data Extraction</Text>
        <Text style={styles.feature}>✅ Face Matching</Text>
        <Text style={styles.feature}>✅ Document Verification</Text>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">🛠️ Recent Fixes Applied</ThemedText>
        <Text style={styles.fix}>✅ UUID Transaction ID Format (Fixed 400 error)</Text>
        <Text style={styles.fix}>✅ Comprehensive Logging Added</Text>
        <Text style={styles.fix}>✅ Navigation Structure Fixed</Text>
        <Text style={styles.fix}>✅ Tab Layout Updated</Text>
        <Text style={styles.fix}>✅ Error Handling Improved</Text>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">🚀 Getting Started</ThemedText>
        <Text style={styles.instruction}>1. Go to "VLens Login" tab</Text>
        <Text style={styles.instruction}>2. Use pre-filled credentials (or your own)</Text>
        <Text style={styles.instruction}>3. Complete 2FA with SMS OTP</Text>
        <Text style={styles.instruction}>4. Launch VLens scanner</Text>
        <Text style={styles.instruction}>5. Follow on-screen instructions</Text>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">📋 Debugging</ThemedText>
        <Text style={styles.debug}>• All interactions are logged to console</Text>
        <Text style={styles.debug}>• Press Cmd+D (iOS) to open dev tools</Text>
        <Text style={styles.debug}>• Check Metro logs for detailed output</Text>
        <Text style={styles.debug}>• Error screens show full JSON responses</Text>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
    lineHeight: 22,
  },
  configItem: {
    flexDirection: 'row',
    marginVertical: 5,
    alignItems: 'flex-start',
  },
  configLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    width: 100,
  },
  configValue: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    fontFamily: 'monospace',
  },
  flowStep: {
    fontSize: 14,
    color: '#666',
    marginVertical: 3,
    paddingLeft: 10,
  },
  feature: {
    fontSize: 14,
    color: '#2e7d32',
    marginVertical: 3,
  },
  fix: {
    fontSize: 14,
    color: '#1976d2',
    marginVertical: 3,
  },
  instruction: {
    fontSize: 14,
    color: '#333',
    marginVertical: 3,
    paddingLeft: 10,
  },
  debug: {
    fontSize: 14,
    color: '#f57f17',
    marginVertical: 3,
  },
});

