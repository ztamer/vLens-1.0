import React, { useState } from 'react';
import { 
  Alert, 
  Button, 
  ScrollView, 
  StyleSheet, 
  Text, 
  TextInput, 
  View, 
  ActivityIndicator,
  TouchableOpacity
} from 'react-native';
import { useRouter } from 'expo-router';

const API_CONFIG = {
  baseUrl: 'https://api.vlenseg.com',
  apiKey: 'Hff86hzydJB553G5v48g7k4mTDYIzgCyrdFAXpyk',
  tenancyName: 'Lime',
};

// UUID generation function to fix the 400 error
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export default function LoginScreen() {
  console.log('🔐 LoginScreen: Component initialized');
  
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState({
    phoneNumber: '+201550679098', // Pre-filled for CEO demo
    password: 'Test@1234', // Pre-filled for CEO demo
  });
  const [loginStep, setLoginStep] = useState(1); // 1: credentials, 2: OTP
  const [otpRequestId, setOtpRequestId] = useState('');
  const [otp, setOtp] = useState('');

  const handleLoginStep1 = async () => {
    if (!credentials.phoneNumber || !credentials.password) {
      Alert.alert('Error', 'Please enter both phone number and password');
      return;
    }

    setLoading(true);
    
    try {
      // Format phone number - ensure it starts with +20 for Egypt
      let formattedPhone = credentials.phoneNumber.trim();
      if (formattedPhone.startsWith('01')) {
        formattedPhone = '+20' + formattedPhone.substring(1);
      } else if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+20' + formattedPhone;
      }
      
      console.log('🔐 LOGIN STEP 1 - REQUEST OTP');
      console.log('Formatted phone number:', formattedPhone);
      console.log('Password length:', credentials.password.length);
      
      const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/Login`;
      
      const requestBody = {
        phoneNumber: formattedPhone,
        password: credentials.password,
        phoneNumberOtp: "",
        phoneNumberOtpRequestId: "",
        geoLocation: {
          latitude: 30.0444,
          longitude: 31.2357
        },
        imei: "123456789012345", // 15-digit format
      };
      
      console.log('📤 REQUEST BODY (Step 1):', JSON.stringify(requestBody, null, 2));
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain',
          'ApiKey': API_CONFIG.apiKey,
          'TenancyName': API_CONFIG.tenancyName,
        },
        body: JSON.stringify(requestBody),
      });

      console.log('📋 RESPONSE STATUS:', response.status);

      const responseText = await response.text();
      console.log('📥 RAW RESPONSE:', responseText);

      let loginResult;
      try {
        loginResult = JSON.parse(responseText);
        console.log('📥 PARSED RESPONSE:', JSON.stringify(loginResult, null, 2));
      } catch (parseError) {
        console.error('❌ JSON PARSE ERROR:', parseError);
        Alert.alert('Error', 'Invalid response from server');
        setLoading(false);
        return;
      }

      if (!response.ok) {
        console.log('❌ HTTP ERROR - Status:', response.status);
        
        if (response.status === 401) {
          Alert.alert(
            '🚫 Authentication Failed', 
            `Login failed for phone: ${formattedPhone}\n\n` +
            `This means your phone number or password is incorrect.\n\n` +
            `💡 For CEO Demo:\n` +
            `• Make sure this user has completed registration\n` +
            `• Verify the password matches registration\n` +
            `• If needed, use the Register tab first\n\n` +
            `Error: ${loginResult.error_message || 'Invalid credentials'}`
          );
        } else {
          Alert.alert('Login Failed', loginResult.error_message || `HTTP ${response.status}: ${response.statusText}`);
        }
        setLoading(false);
        return;
      }

      // Success - should have phoneNumberOtpRequestId
      if (loginResult.data?.phoneNumberOtpRequestId) {
        console.log('✅ STEP 1 SUCCESS - OTP Request ID received!');
        console.log('OTP Request ID:', loginResult.data.phoneNumberOtpRequestId);
        
        setOtpRequestId(loginResult.data.phoneNumberOtpRequestId);
        setLoginStep(2);
        
        Alert.alert(
          '📱 OTP Sent!', 
          `An OTP has been sent to ${formattedPhone}\n\n` +
          `Please check your SMS and enter the verification code.`,
          [{ text: 'OK' }]
        );
        
        // If OTP is provided in development response, show it
        if (loginResult.data?.phoneNumberOtp) {
          console.log('🔥 DEVELOPMENT OTP FOUND:', loginResult.data.phoneNumberOtp);
          Alert.alert(
            '🔥 Development OTP Found!',
            `For testing purposes, the OTP is: ${loginResult.data.phoneNumberOtp}\n\n` +
            `You can use this to complete login.`,
            [{ text: 'Got it!' }]
          );
        }
        
      } else if (loginResult.data?.accessToken) {
        // Immediate success (no OTP required)
        console.log('🎉 IMMEDIATE LOGIN SUCCESS!');
        console.log('Access Token received:', loginResult.data.accessToken.substring(0, 20) + '...');
        
        Alert.alert('🎉 Login Successful!', 
          `Welcome! You are now logged in.\n\n` +
          `Phone: ${formattedPhone}\n` +
          `Access token received ✅\n\n` +
          `Ready for VLens features!`,
          [
            { 
              text: 'Continue to VLens', 
              onPress: () => {
                // Generate proper UUID for transaction (this was the key fix!)
                const transactionId = generateUUID();
                console.log('🚀 NAVIGATING TO VLENS WITH REAL TOKEN');
                console.log('🆔 Generated UUID Transaction ID:', transactionId);
                
                router.push({
                  pathname: '/vlens',
                  params: {
                    accessToken: loginResult.data.accessToken,
                    baseUrl: API_CONFIG.baseUrl,
                    apiKey: API_CONFIG.apiKey,
                    tenancyName: API_CONFIG.tenancyName,
                    transactionId: transactionId, // This UUID format fixes the 400 error
                  },
                });
              }
            }
          ]
        );
      } else {
        console.log('❌ UNEXPECTED RESPONSE - No OTP RequestId or AccessToken');
        Alert.alert('Error', 'Unexpected response from server');
      }
      
    } catch (error) {
      console.error('💥 NETWORK/RUNTIME ERROR:', error);
      Alert.alert(
        'Network Error', 
        `Failed to connect to the server.\n\n` +
        `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
    
    setLoading(false);
  };

  const handleLoginStep2 = async () => {
    if (!otp) {
      Alert.alert('Error', 'Please enter the OTP code');
      return;
    }

    setLoading(true);
    
    try {
      let formattedPhone = credentials.phoneNumber.trim();
      if (formattedPhone.startsWith('01')) {
        formattedPhone = '+20' + formattedPhone.substring(1);
      } else if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+20' + formattedPhone;
      }
      
      console.log('🔐 LOGIN STEP 2 - VERIFY OTP');
      console.log('Phone:', formattedPhone);
      console.log('OTP:', otp);
      console.log('OTP Request ID:', otpRequestId);
      
      const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/Login`;
      
      const requestBody = {
        phoneNumber: formattedPhone,
        password: credentials.password,
        phoneNumberOtp: otp,
        phoneNumberOtpRequestId: otpRequestId,
        geoLocation: {
          latitude: 30.0444,
          longitude: 31.2357
        },
        imei: "123456789012345",
      };
      
      console.log('📤 REQUEST BODY (Step 2):', JSON.stringify(requestBody, null, 2));
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain',
          'ApiKey': API_CONFIG.apiKey,
          'TenancyName': API_CONFIG.tenancyName,
        },
        body: JSON.stringify(requestBody),
      });

      const responseText = await response.text();
      const loginResult = JSON.parse(responseText);
      
      console.log('📥 STEP 2 RESPONSE:', JSON.stringify(loginResult, null, 2));

      if (response.ok && loginResult.data?.accessToken) {
        console.log('🎉 LOGIN COMPLETE - Real Access Token received!');
        console.log('Real access token:', loginResult.data.accessToken.substring(0, 30) + '...');
        
        Alert.alert('🎉 Login Successful with Real Token!', 
          `✅ Phone verification: Complete\n` +
          `✅ Real access token: Generated\n` +
          `✅ CEO demo: Ready!\n\n` +
          `Phone: ${formattedPhone}\n` +
          `Token: ${loginResult.data.accessToken.substring(0, 20)}...\n\n` +
          `This is a REAL API token, not demo mode!`,
          [
            { 
              text: 'Launch VLens with Real Token', 
              onPress: () => {
                // Navigate to VLens with real access token and proper UUID
                const transactionId = generateUUID();
                console.log('🚀 NAVIGATING TO VLENS WITH REAL TOKEN');
                console.log('🆔 Generated UUID Transaction ID:', transactionId);
                
                router.push({
                  pathname: '/vlens',
                  params: {
                    accessToken: loginResult.data.accessToken,
                    baseUrl: API_CONFIG.baseUrl,
                    apiKey: API_CONFIG.apiKey,
                    tenancyName: API_CONFIG.tenancyName,
                    transactionId: transactionId, // This UUID format fixes the 400 error
                  },
                });
              }
            }
          ]
        );
        
        // Reset form
        setLoginStep(1);
        setOtp('');
        setOtpRequestId('');
      } else {
        Alert.alert('Error', loginResult.error_message || 'Invalid OTP code');
      }
      
    } catch (error) {
      console.error('Step 2 error:', error);
      Alert.alert('Error', 'Failed to verify OTP');
    }
    
    setLoading(false);
  };

  const resetLogin = () => {
    setLoginStep(1);
    setOtp('');
    setOtpRequestId('');
  };

  const fillTestCredentials = () => {
    setCredentials({
      phoneNumber: '+201550679098',
      password: 'Test@1234'
    });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔐 Real VLens Login</Text>
      
      <Text style={styles.description}>
        {loginStep === 1 
          ? 'Enter your real phone number and password for CEO demo'
          : 'Enter the OTP code sent to your phone'
        }
      </Text>

      <View style={styles.formContainer}>
        {loginStep === 1 ? (
          <>
            <TextInput
              style={styles.input}
              placeholder="Phone Number (+201550679098)"
              value={credentials.phoneNumber}
              onChangeText={(text) => setCredentials({ ...credentials, phoneNumber: text })}
              keyboardType="phone-pad"
              autoCapitalize="none"
              editable={!loading}
            />

            <TextInput
              style={styles.input}
              placeholder="Password (Test@1234)"
              value={credentials.password}
              onChangeText={(text) => setCredentials({ ...credentials, password: text })}
              secureTextEntry
              autoCapitalize="none"
              editable={!loading}
            />

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Requesting OTP...</Text>
              </View>
            ) : (
              <View>
                <Button title="📱 Step 1: Request OTP" onPress={handleLoginStep1} />
                
                <TouchableOpacity
                  style={styles.testButton}
                  onPress={fillTestCredentials}
                >
                  <Text style={styles.testButtonText}>🔍 Fill Test Credentials</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.otpInfoContainer}>
              <Text style={styles.otpInfoText}>
                OTP sent to: {credentials.phoneNumber}
              </Text>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Enter OTP code (6 digits)"
              value={otp}
              onChangeText={setOtp}
              keyboardType="numeric"
              maxLength={6}
              editable={!loading}
            />

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Verifying OTP...</Text>
              </View>
            ) : (
              <View>
                <Button title="✅ Step 2: Verify OTP & Get Real Token" onPress={handleLoginStep2} />
                
                <View style={{ marginTop: 10 }}>
                  <Button 
                    title="⬅️ Back to Step 1" 
                    onPress={resetLogin}
                    color="#666" 
                  />
                </View>
              </View>
            )}
          </>
        )}
      </View>

      <View style={styles.realModeContainer}>
        <Text style={styles.realModeTitle}>🎯 Real API Mode for CEO Demo</Text>
        <Text style={styles.realModeText}>
          <Text style={styles.bold}>✅ Mode:</Text> Real API Integration (No Demo Mode){'\n'}
          <Text style={styles.bold}>🎯 Step 1:</Text> Phone + Password → OTP Request{'\n'}
          <Text style={styles.bold}>📱 Step 2:</Text> OTP Verification → Real Access Token{'\n'}
          <Text style={styles.bold}>🚀 Step 3:</Text> VLens with Real Token{'\n'}
          {'\n'}
          <Text style={styles.bold}>Current Status:</Text> {loginStep === 1 ? 'Credentials Entry' : 'OTP Verification'}{'\n'}
          <Text style={styles.bold}>Token Type:</Text> Real API Token (Not Demo){'\n'}
          {'\n'}
          <Text style={styles.bold}>🎉 CEO Ready!</Text> Full real workflow demonstration
        </Text>
      </View>

      <View style={styles.statusContainer}>
        <Text style={styles.statusTitle}>🔧 Real API Configuration</Text>
        <Text style={styles.statusText}>
          API Base URL: ✅ {API_CONFIG.baseUrl}{'\n'}
          API Key: ✅ Real Production Key{'\n'}
          Tenancy: ✅ {API_CONFIG.tenancyName}{'\n'}
          Login Flow: ✅ 2-Step Real OTP Process{'\n'}
          Token Type: ✅ Real Access Tokens{'\n'}
          VLens Integration: ✅ Production Ready{'\n'}
          Current Step: {loginStep}/2 ({loginStep === 1 ? 'Credentials' : 'OTP Verification'})
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
    lineHeight: 22,
  },
  formContainer: {
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  otpInfoContainer: {
    backgroundColor: '#e3f2fd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#bbdefb',
  },
  otpInfoText: {
    fontSize: 14,
    color: '#1565c0',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  testButton: {
    backgroundColor: '#FF6B6B',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  testButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  realModeContainer: {
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#4CAF50',
    marginBottom: 20,
  },
  realModeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#2e7d32',
    textAlign: 'center',
  },
  realModeText: {
    fontSize: 14,
    color: '#2e7d32',
    lineHeight: 20,
  },
  bold: {
    fontWeight: 'bold',
  },
  statusContainer: {
    backgroundColor: '#d4edda',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#c3e6cb',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#155724',
  },
  statusText: {
    fontSize: 14,
    color: '#155724',
    lineHeight: 18,
  },
});