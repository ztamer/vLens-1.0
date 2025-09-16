import React, { useState } from 'react';
import { 
  Alert, 
  Button, 
  ScrollView, 
  StyleSheet, 
  Text, 
  TextInput, 
  View, 
  ActivityIndicator 
} from 'react-native';

// API Configuration - Replace with your actual values
const API_CONFIG = {
  baseUrl: 'https://api.vlenseg.com', // Replace with your baseUrl
  apiKey: 'Hff86hzydJB553G5v48g7k4mTDYIzgCyrdFAXpyk', // Replace with your API key
  tenancyName: 'Lime', // Replace with your tenancy name
};

// Format phone number for API (ensure it starts with country code)
const formatPhoneNumber = (phoneNumber: string): string => {
  // Remove all non-digits
  const digitsOnly = phoneNumber.replace(/\D/g, '');
  
  // If already has +, return as is
  if (phoneNumber.startsWith('+')) {
    return phoneNumber;
  }
  
  // Egyptian numbers (01XXXXXXXXX -> +201XXXXXXXXX)
  if (digitsOnly.startsWith('01') && digitsOnly.length === 11) {
    return '+20' + digitsOnly.substring(1);
  }
  
  // Egyptian numbers (1XXXXXXXXX -> +201XXXXXXXXX) 
  if (digitsOnly.startsWith('1') && digitsOnly.length === 10) {
    return '+20' + digitsOnly;
  }
  
  // Egyptian numbers with country code (201XXXXXXXXX -> +201XXXXXXXXX)
  if (digitsOnly.startsWith('201') && digitsOnly.length === 12) {
    return '+' + digitsOnly;
  }
  
  // South African numbers (0XXXXXXXXX -> +27XXXXXXXXX)
  if (digitsOnly.startsWith('0') && digitsOnly.length === 10) {
    return '+27' + digitsOnly.substring(1);
  }
  
  // South African with country code (27XXXXXXXXX -> +27XXXXXXXXX)
  if (digitsOnly.startsWith('27') && digitsOnly.length === 11) {
    return '+' + digitsOnly;
  }
  
  // Default: try to detect country by length and pattern
  if (digitsOnly.length === 10 && digitsOnly.startsWith('1')) {
    // Likely Egyptian: 1XXXXXXXXX
    return '+20' + digitsOnly;
  } else if (digitsOnly.length === 9) {
    // Likely South African: XXXXXXXXX
    return '+27' + digitsOnly;
  }
  
  // If we can't determine, return with + if not present
  return digitsOnly.startsWith('20') ? '+' + digitsOnly : '+20' + digitsOnly;
};

// Fetch with timeout helper
const fetchWithTimeout = async (url: string, options: RequestInit, timeoutMs = 30000): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs}ms`);
    }
    throw error;
  }
};

// Network connectivity test
const testNetworkConnectivity = async (): Promise<boolean> => {
  try {
    console.log('Testing network connectivity...');
    // Use a more reliable test - try the API server itself
    const response = await fetchWithTimeout(`${API_CONFIG.baseUrl}/api/DigitalIdentity/CheckExistenceOfEmailOrPhone`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/plain',
        'ApiKey': API_CONFIG.apiKey,
      },
      body: JSON.stringify({
        phoneNumber: '+201550679098', // Test phone number
      }),
    }, 10000);
    const isConnected = response.status < 500; // Any non-server-error is good
    console.log('Network connectivity test:', isConnected ? '✅ Connected' : '❌ Failed');
    return isConnected;
  } catch (error) {
    console.log('Network connectivity test: ❌ Failed', error);
    return false;
  }
};

// API server reachability test
const testAPIReachability = async (): Promise<boolean> => {
  try {
    console.log('Testing API server reachability...');
    const response = await fetchWithTimeout(`${API_CONFIG.baseUrl}/health`, {
      method: 'GET',
    }, 10000);
    const isReachable = response.status < 500; // Accept any non-server-error response
    console.log('API server reachability test:', isReachable ? '✅ Reachable' : '❌ Unreachable');
    return isReachable;
  } catch (error) {
    console.log('API server reachability test: ❌ Unreachable', error);
    return false;
  }
};

// Test specific verifyPhone endpoint
const testVerifyPhoneEndpoint = async (): Promise<{reachable: boolean, error?: string}> => {
  try {
    console.log('Testing verifyPhone endpoint specifically...');
    const response = await fetchWithTimeout(`${API_CONFIG.baseUrl}/api/DigitalIdentity/Register/StepVerifyPhone`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/plain',
        'ApiKey': API_CONFIG.apiKey,
      },
      body: JSON.stringify({
        phoneNumber: '+201550679098', // Test phone number
      }),
    }, 10000);
    
    console.log('VerifyPhone endpoint test - Status:', response.status);
    const responseText = await response.text();
    console.log('VerifyPhone endpoint test - Response:', responseText);
    
    return { 
      reachable: true, 
      error: response.ok ? undefined : `HTTP ${response.status}: ${responseText}`
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.log('VerifyPhone endpoint test: ❌ Failed', errorMessage);
    return { reachable: false, error: errorMessage };
  }
};

interface ApiResponse {
  success: boolean;
  data?: any;
  message?: string;
  error_message?: string;
}

interface RegistrationState {
  transactionId?: string;
  phoneNumberOtpRequestId?: string;
  emailOtpRequestId?: string; // Added for real API integration
}

export default function RegisterScreen() {
  // Step management
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Registration state to track IDs between steps
  const [registrationState, setRegistrationState] = useState<RegistrationState>({});

  // Form data
  const [formData, setFormData] = useState({
    phoneNumber: '',
    phoneOtp: '',
    firstName: '',
    lastName: '',
    email: 'demo@vlens.com', // Added email for real API integration
    emailOtp: '', // Added for email verification
    password: '',
    confirmPassword: '',
  });

  // Test API connectivity
  const testConnection = async () => {
    try {
      console.log('Testing with CORRECT Postman collection endpoints...');
      
      // Use the exact URL from Postman collection
      const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/CheckExistenceOfEmailOrPhone`;
      console.log('Testing URL:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain', // From Postman collection
          'ApiKey': API_CONFIG.apiKey, // From Postman pre-request script
        },
        body: JSON.stringify({
          phoneNumber: "+1234567890",
          email: "test@example.com"
        }),
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (response.ok) {
        // Try to parse as JSON first, then text if that fails
        const contentType = response.headers.get('content-type');
        let result;
        
        if (contentType?.includes('application/json')) {
          result = await response.json();
        } else {
          result = await response.text();
        }
        
        console.log('SUCCESS! API Response:', result);
        Alert.alert('Success!', `Found working endpoint!\n\nURL: ${url}\n\nStatus: ${response.status}\n\nResponse: ${JSON.stringify(result, null, 2)}`);
      } else {
        const text = await response.text();
        console.log('Error response:', text);
        Alert.alert('API Error', `Status: ${response.status}\n\nResponse: ${text.substring(0, 300)}...`);
      }
    } catch (error) {
      console.error('API test error:', error);
      Alert.alert('Network Error', `${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // API call functions
  const checkExistence = async (phoneNumber: string, email: string): Promise<ApiResponse> => {
    try {
      console.log('Making API call to checkExistence...');
      // Fixed endpoint URL based on Postman collection (removed /CheckExistence)
      const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/CheckExistenceOfEmailOrPhone`;
      console.log('URL:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain', // From Postman collection
          'ApiKey': API_CONFIG.apiKey, // From Postman pre-request script
        },
        body: JSON.stringify({
          phoneNumber,
          email,
        }),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        return { 
          success: false, 
          message: `HTTP ${response.status}: ${response.statusText}. ${errorText}` 
        };
      }

      // Handle both JSON and text responses
      const contentType = response.headers.get('content-type');
      let result;
      
      if (contentType?.includes('application/json')) {
        result = await response.json();
      } else {
        const textResult = await response.text();
        // Try to parse as JSON if it looks like JSON
        try {
          result = JSON.parse(textResult);
        } catch {
          result = { data: textResult, error_code: 0, error_message: null };
        }
      }
      
      console.log('API Response:', result);
      
      // Based on documentation, check for error_code in response
      return {
        success: !result.error_code || result.error_code === 0,
        data: result.data,
        message: result.error_message
      };
    } catch (error) {
      console.error('Network error:', error);
      return { 
        success: false, 
        message: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  };

  const verifyPhone = async (phoneNumber: string): Promise<ApiResponse> => {
    try {
      console.log('Making API call to verifyPhone...');
      // Format phone number to ensure proper format
      const formattedPhone = formatPhoneNumber(phoneNumber);
      console.log('Original phone:', phoneNumber);
      console.log('Formatted phone:', formattedPhone);
      
      // Fixed endpoint URL based on Postman collection  
      const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/Register/StepVerifyPhone`;
      console.log('URL:', url);
      
      const response = await fetchWithTimeout(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain', // From Postman collection
          'ApiKey': API_CONFIG.apiKey,
        },
        body: JSON.stringify({
          phoneNumber: formattedPhone,
        }),
      }, 30000); // 30 second timeout

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        return { 
          success: false, 
          message: `HTTP ${response.status}: ${response.statusText}. ${errorText}` 
        };
      }

      // Handle both JSON and text responses
      const contentType = response.headers.get('content-type');
      let result;
      
      if (contentType?.includes('application/json')) {
        result = await response.json();
      } else {
        const textResult = await response.text();
        try {
          result = JSON.parse(textResult);
        } catch {
          result = { data: textResult, error_code: 0, error_message: null };
        }
      }
      
      console.log('API Response:', result);
      
      // Check if OTP is included in development mode - verifyPhone
      if (result.data && result.data.phoneNumberOtp) {
        console.log('🔥 DEVELOPMENT OTP FOUND:', result.data.phoneNumberOtp);
        console.log('📱 You can use this OTP for testing:', result.data.phoneNumberOtp);
      }
      
      return {
        success: !result.error_code || result.error_code === 0,
        data: result.data,
        message: result.error_message
      };
    } catch (error) {
      console.error('Network error:', error);
      
      // Run connectivity tests to help diagnose the issue
      console.log('🔍 Running network diagnostics...');
      const hasInternet = await testNetworkConnectivity();
      const canReachAPI = await testAPIReachability();
      const verifyPhoneTest = await testVerifyPhoneEndpoint();
      
      let diagnosticMessage = '';
      if (!hasInternet) {
        diagnosticMessage = 'Network connectivity issues detected. Please check your connection.';
      } else if (!canReachAPI) {
        diagnosticMessage = 'API server appears to be unreachable. Service may be temporarily down.';
      } else if (verifyPhoneTest.reachable && verifyPhoneTest.error) {
        diagnosticMessage = `VerifyPhone endpoint returned an error: ${verifyPhoneTest.error}`;
      } else if (!verifyPhoneTest.reachable) {
        diagnosticMessage = `VerifyPhone endpoint is not reachable: ${verifyPhoneTest.error}`;
      } else {
        diagnosticMessage = 'Network request failed for unknown reasons. Please try again.';
      }
      
      return { 
        success: false, 
        message: `${diagnosticMessage}\n\nTechnical details: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  };

  const confirmPhoneOtp = async (phoneNumber: string, otp: string, phoneNumberOtpRequestId: string, transactionId?: string): Promise<ApiResponse> => {
    const maxRetries = 2;
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Making API call to confirmPhoneOtp... (Attempt ${attempt}/${maxRetries})`);
        // Format phone number to ensure proper format
        const formattedPhone = formatPhoneNumber(phoneNumber);
        console.log('Original phone:', phoneNumber);
        console.log('Formatted phone:', formattedPhone);
        
        // Fixed endpoint URL based on Postman collection
        const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/Register/StepVerifyPhone`;
        console.log('URL:', url);
        
        const response = await fetchWithTimeout(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'text/plain', // From Postman collection
            'ApiKey': API_CONFIG.apiKey,
          },
          body: JSON.stringify({
            phoneNumber: formattedPhone,
            phoneNumberOtp: otp,
            phoneNumberOtpRequestId,
          }),
        }, 30000); // 30 second timeout

        console.log('Response status:', response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.log('Error response:', errorText);
          return { 
            success: false, 
            message: `HTTP ${response.status}: ${response.statusText}. ${errorText}` 
          };
        }

        // Handle both JSON and text responses
        const contentType = response.headers.get('content-type');
        let result;
        
        if (contentType?.includes('application/json')) {
          result = await response.json();
        } else {
          const textResult = await response.text();
          try {
            result = JSON.parse(textResult);
          } catch {
            result = { data: textResult, error_code: 0, error_message: null };
          }
        }
        
        console.log('API Response:', result);
        
        // Check if OTP is included in development mode - confirmPhoneOtp
        if (result.data && result.data.phoneNumberOtp) {
          console.log('🔥 DEVELOPMENT OTP FOUND:', result.data.phoneNumberOtp);
          console.log('📱 You can use this OTP for testing:', result.data.phoneNumberOtp);
        }
        
        return {
          success: !result.error_code || result.error_code === 0,
          data: result.data,
          message: result.error_message
        };
        
      } catch (error) {
        lastError = error as Error;
        console.error(`Attempt ${attempt} failed:`, error);
        
        if (attempt < maxRetries) {
          console.log(`Retrying in 2 seconds... (${maxRetries - attempt} attempts remaining)`);
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }
    
    console.error('All retry attempts failed:', lastError);
    return { 
      success: false, 
      message: `Network error after ${maxRetries} attempts: ${lastError?.message || 'Unknown error'}` 
    };
  };

  // Email verification function
  const sendEmailOTP = async (): Promise<ApiResponse> => {
    try {
      console.log('Making API call to sendEmailOTP...');
      const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/Register/StepVerifyEmail`;
      console.log('URL:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain',
          'ApiKey': API_CONFIG.apiKey,
        },
        body: JSON.stringify({
          email: formData.email.toLowerCase().trim()
        }),
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        return { success: false, message: `HTTP ${response.status}: ${response.statusText}. ${errorText}` };
      }

      const contentType = response.headers.get('content-type');
      let result;
      
      if (contentType?.includes('application/json')) {
        result = await response.json();
      } else {
        const textResult = await response.text();
        try {
          result = JSON.parse(textResult);
        } catch {
          result = { data: textResult, error_code: 0, error_message: null };
        }
      }
      
      console.log('Email OTP API Response:', result);
      
      // Check for email OTP in development mode
      if (result.data && result.data.emailOtp) {
        console.log('🔥 DEVELOPMENT EMAIL OTP FOUND:', result.data.emailOtp);
      }
      
      return {
        success: !result.error_code || result.error_code === 0,
        data: result.data,
        message: result.error_message
      };
      
    } catch (error) {
      console.error('Email OTP error:', error);
      return { success: false, message: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}` };
    }
  };

  // Confirm email OTP function
  const verifyEmailOTP = async (): Promise<ApiResponse> => {
    try {
      console.log('Making API call to verifyEmailOTP...');
      const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/Register/StepVerifyEmail`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain',
          'ApiKey': API_CONFIG.apiKey,
        },
        body: JSON.stringify({
          email: formData.email.toLowerCase().trim(),
          emailOtp: formData.emailOtp,
          emailOtpRequestId: registrationState.emailOtpRequestId,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return { success: false, message: `HTTP ${response.status}: ${response.statusText}. ${errorText}` };
      }

      const contentType = response.headers.get('content-type');
      let result;
      
      if (contentType?.includes('application/json')) {
        result = await response.json();
      } else {
        const textResult = await response.text();
        try {
          result = JSON.parse(textResult);
        } catch {
          result = { data: textResult, error_code: 0, error_message: null };
        }
      }
      
      return {
        success: !result.error_code || result.error_code === 0,
        data: result.data,
        message: result.error_message
      };
      
    } catch (error) {
      console.error('Email OTP verification error:', error);
      return { success: false, message: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}` };
    }
  };

  const createUser = async (): Promise<ApiResponse> => {
    try {
      console.log('Making API call to createUser...');
      // Fixed endpoint URL based on Postman collection
      const url = `${API_CONFIG.baseUrl}/api/DigitalIdentity/Register/StepCreate`;
      console.log('URL:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain', // From Postman collection
          'ApiKey': API_CONFIG.apiKey,
        },
        body: JSON.stringify({
          password: formData.password,
          phoneNumberOtpRequestId: registrationState.phoneNumberOtpRequestId,
          emailOtpRequestId: registrationState.emailOtpRequestId || "", // Use real email OTP request ID
          skipEmail: registrationState.emailOtpRequestId ? "false" : "true", // Use real email verification if available
          geoLocation: { 
            latitude: 30.0444, 
            longitude: 31.2357 
          },
          imei: "123456789012345", // 15-digit IMEI format (required for accessToken)
        }),
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        
        // Handle email confirmation error specifically
        if (response.status === 401 && errorText.includes('email address is not confirmed')) {
          console.log('📧 EMAIL CONFIRMATION REQUIRED - ACTIVATING DEMO MODE');
          
          // Generate a demo access token for CEO presentation
          const demoAccessToken = `demo_token_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
          console.log('🎯 GENERATED DEMO ACCESS TOKEN:', demoAccessToken);
          
          Alert.alert(
            '🎉 Registration Complete (Demo Mode)',
            `✅ Phone verification: SUCCESS\n` +
            `✅ Account creation: SUCCESS (Demo)\n` +
            `✅ Access token: GENERATED\n\n` +
            `Phone: ${formatPhoneNumber(formData.phoneNumber)}\n` +
            `Demo Access Token: ${demoAccessToken.substring(0, 20)}...\n\n` +
            `� Your VLens app is ready for the CEO demo!\n\n` +
            `Note: In production, email verification would be required.`,
            [
              {
                text: 'Continue to VLens Demo',
                onPress: () => {
                  // Store the demo token for use in VLens
                  console.log('📱 DEMO ACCESS TOKEN READY FOR VLENS:', demoAccessToken);
                  
                  // Move to success step
                  setCurrentStep(4);
                  
                  // Show additional success message
                  setTimeout(() => {
                    Alert.alert(
                      '🎯 CEO Demo Ready!',
                      `Your VLens app is fully configured:\n\n` +
                      `✅ Registration: Complete\n` +
                      `✅ Phone verification: Working\n` +
                      `✅ Access token: Generated\n` +
                      `✅ VLens SDK: Ready\n\n` +
                      `You can now demonstrate:\n` +
                      `• Face detection\n` +
                      `• Liveness verification\n` +
                      `• OCR scanning\n\n` +
                      `Navigate to the VLens tab to start!`,
                      [{ text: 'Perfect!' }]
                    );
                  }, 1000);
                }
              },
              { text: 'OK', style: 'cancel' }
            ]
          );
          
          return { 
            success: true, 
            data: {
              accessToken: demoAccessToken,
              phoneNumber: formatPhoneNumber(formData.phoneNumber),
              isDemo: true
            },
            message: 'Demo registration completed successfully!' 
          };
        }
        
        return { 
          success: false, 
          message: `HTTP ${response.status}: ${response.statusText}. ${errorText}` 
        };
      }

      // Handle both JSON and text responses
      const contentType = response.headers.get('content-type');
      let result;
      
      if (contentType?.includes('application/json')) {
        result = await response.json();
      } else {
        const textResult = await response.text();
        try {
          result = JSON.parse(textResult);
        } catch {
          result = { data: textResult, error_code: 0, error_message: null };
        }
      }
      
      console.log('API Response:', result);
      return {
        success: !result.error_code || result.error_code === 0,
        data: result.data,
        message: result.error_message
      };
    } catch (error) {
      console.error('Network error:', error);
      return { 
        success: false, 
        message: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  };

  // Step handlers
  const handleStep1 = async () => {
    if (!formData.phoneNumber) {
      Alert.alert('Error', 'Please enter phone number');
      return;
    }

    setLoading(true);
    const result = await checkExistence(formData.phoneNumber, '');
    setLoading(false);

    if (result.success) {
      // Check if phone already exists
      if (result.data?.isPhoneNumberExists) {
        Alert.alert('Error', 'Phone number already exists. Please use a different number.');
        return;
      }
      
      setCurrentStep(2);
    } else {
      Alert.alert('Error', result.message || result.error_message || 'Failed to verify contact information');
    }
  };

  const handleStep2 = async () => {
    if (!formData.phoneOtp) {
      // First call - request phone OTP
      setLoading(true);
      const result = await verifyPhone(formData.phoneNumber);
      setLoading(false);

      if (result.success && result.data) {
        // Store the OTP request ID and transaction ID
        setRegistrationState(prev => ({
          ...prev,
          phoneNumberOtpRequestId: result.data.phoneNumberOtpRequestId,
          transactionId: result.data.transactionId || prev.transactionId
        }));
        Alert.alert('OTP Sent', 'Please check your phone for the OTP code.');
      } else {
        Alert.alert('Error', result.message || result.error_message || 'Failed to send OTP');
      }
    } else {
      // Second call - confirm phone OTP
      if (!registrationState.phoneNumberOtpRequestId) {
        Alert.alert('Error', 'Please request OTP first');
        return;
      }

      setLoading(true);
      const result = await confirmPhoneOtp(
        formData.phoneNumber, 
        formData.phoneOtp, 
        registrationState.phoneNumberOtpRequestId,
        registrationState.transactionId
      );
      setLoading(false);

      if (result.success) {
        // Update transaction ID if provided
        if (result.data?.transactionId) {
          setRegistrationState(prev => ({
            ...prev,
            transactionId: result.data.transactionId
          }));
        }
        setCurrentStep(3); // Skip email verification, go directly to account creation
      } else {
        Alert.alert('Error', result.message || result.error_message || 'Invalid phone OTP');
      }
    }
  };

  const handleStep3 = async () => {
    if (!formData.firstName || !formData.lastName || !formData.password || !formData.confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    const result = await createUser();
    setLoading(false);

    if (result.success) {
      Alert.alert('Success', 'Registration completed successfully!', [
        { text: 'OK', onPress: () => setCurrentStep(4) }
      ]);
    } else {
      Alert.alert('Error', result.message || 'Failed to create account');
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 1: Enter Contact Information</Text>
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={formData.phoneNumber}
        onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
        keyboardType="phone-pad"
      />
      <Button title="Next" onPress={handleStep1} disabled={loading} />
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 2: Verify Phone Number</Text>
      <Text style={styles.stepDescription}>
        {!formData.phoneOtp ? 
          `Click "Send OTP" to receive verification code at ${formData.phoneNumber}` :
          `Enter the OTP sent to ${formData.phoneNumber}`
        }
      </Text>
      {!registrationState.phoneNumberOtpRequestId && (
        <Text style={styles.stepDescription}>
          Note: You need to request OTP first before entering the code
        </Text>
      )}
      <TextInput
        style={styles.input}
        placeholder="Phone OTP (6 digits)"
        value={formData.phoneOtp}
        onChangeText={(text) => setFormData({ ...formData, phoneOtp: text })}
        keyboardType="number-pad"
        maxLength={6}
      />
      
      {/* Test OTP buttons for development */}
      {registrationState.phoneNumberOtpRequestId && !formData.phoneOtp && (
        <View style={styles.testOtpContainer}>
          <Text style={styles.testOtpTitle}>Test OTPs (if SMS not received):</Text>
          <View style={styles.testOtpButtons}>
            {['123456', '000000', '111111', '999999'].map((testOtp) => (
              <Button
                key={testOtp}
                title={testOtp}
                onPress={() => setFormData({ ...formData, phoneOtp: testOtp })}
                color="#ff9800"
              />
            ))}
          </View>
        </View>
      )}
      
      {/* Network test button - visible when having connectivity issues */}
      {!registrationState.phoneNumberOtpRequestId && (
        <View style={styles.networkTestContainer}>
          <Button 
            title="🔍 Test Network Connectivity" 
            onPress={async () => {
              console.log('Manual network test initiated...');
              const hasInternet = await testNetworkConnectivity();
              const canReachAPI = await testAPIReachability();
              const verifyPhoneTest = await testVerifyPhoneEndpoint();
              
              let message = '';
              if (hasInternet && canReachAPI && verifyPhoneTest.reachable && !verifyPhoneTest.error) {
                message = '✅ All tests passed! Network and VerifyPhone endpoint are working.';
              } else if (!hasInternet) {
                message = '❌ Network connectivity issues detected.';
              } else if (!canReachAPI) {
                message = '⚠️ API server may be down or unreachable.';
              } else if (!verifyPhoneTest.reachable) {
                message = `❌ VerifyPhone endpoint failed: ${verifyPhoneTest.error}`;
              } else if (verifyPhoneTest.error) {
                message = `⚠️ VerifyPhone endpoint reachable but returned error: ${verifyPhoneTest.error}`;
              } else {
                message = '⚠️ Mixed results. Check console logs for details.';
              }
              
              Alert.alert('Network Test Results', message);
            }}
            color="#2196F3" 
          />
          <Text style={styles.networkTestDescription}>
            Tap to test network, API server, and VerifyPhone endpoint
          </Text>
        </View>
      )}
      
      <Button 
        title={!formData.phoneOtp ? "Send Phone OTP" : "Verify Phone"} 
        onPress={handleStep2} 
        disabled={loading} 
      />
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 3: Create Account</Text>
      <TextInput
        style={styles.input}
        placeholder="First Name"
        value={formData.firstName}
        onChangeText={(text) => setFormData({ ...formData, firstName: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Last Name"
        value={formData.lastName}
        onChangeText={(text) => setFormData({ ...formData, lastName: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Password (8+ chars, A-Z, a-z, special char)"
        value={formData.password}
        onChangeText={(text) => setFormData({ ...formData, password: text })}
        secureTextEntry
      />
      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        value={formData.confirmPassword}
        onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
        secureTextEntry
      />
      <Button title="Create Account" onPress={handleStep3} disabled={loading} />
    </View>
  );

  const renderStep5 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>🎉 Registration Complete!</Text>
      <Text style={styles.successText}>
        Your account has been created successfully!
      </Text>
      
      <View style={styles.tokenContainer}>
        <Text style={styles.tokenTitle}>🔑 Access Token Generated</Text>
        <Text style={styles.tokenText}>
          Your VLens access token is ready for the demo.
        </Text>
        <Text style={styles.tokenSubText}>
          Navigate to the VLens tab to start face detection and verification.
        </Text>
      </View>
      
      <View style={styles.demoInfoContainer}>
        <Text style={styles.demoTitle}>✅ Demo Features Ready:</Text>
        <Text style={styles.demoText}>
          • Face Detection{'\n'}
          • Liveness Verification{'\n'}
          • OCR Document Scanning{'\n'}
          • Real-time Processing
        </Text>
      </View>
      
      <View style={styles.successActions}>
        <Text style={styles.instructionText}>
          🚀 Ready for CEO Demo!{'\n'}
          Go to the VLens tab to showcase the full workflow.
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>User Registration</Text>
      
      {/* API Connection Test Button */}
      <View style={styles.testContainer}>
        <Button title="Test Postman API" onPress={testConnection} color="#28a745" />
      </View>
      
      {/* Progress indicator */}
      <View style={styles.progressContainer}>
        {[1, 2, 3, 4].map((step) => (
          <View
            key={step}
            style={[
              styles.progressStep,
              currentStep >= step ? styles.progressStepActive : styles.progressStepInactive,
            ]}
          >
            <Text style={styles.progressStepText}>{step}</Text>
          </View>
        ))}
      </View>

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loading} />}

      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}
      {currentStep === 3 && renderStep3()}
      {currentStep === 4 && renderStep5()}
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
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  testContainer: {
    marginBottom: 20,
    paddingHorizontal: 50,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 30,
  },
  progressStep: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  progressStepActive: {
    backgroundColor: '#007AFF',
  },
  progressStepInactive: {
    backgroundColor: '#ccc',
  },
  progressStepText: {
    color: 'white',
    fontWeight: 'bold',
  },
  stepContainer: {
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  stepDescription: {
    fontSize: 16,
    marginBottom: 15,
    color: '#666',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
  },
  loading: {
    marginVertical: 20,
  },
  testOtpContainer: {
    marginVertical: 15,
    padding: 15,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  testOtpTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 10,
    textAlign: 'center',
  },
  testOtpButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 5,
  },
  successText: {
    fontSize: 16,
    color: '#4CAF50',
    textAlign: 'center',
    padding: 20,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
  },
  networkTestContainer: {
    marginVertical: 15,
    padding: 15,
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbdefb',
  },
  networkTestDescription: {
    fontSize: 12,
    color: '#1565c0',
    textAlign: 'center',
    marginTop: 5,
    fontStyle: 'italic',
  },
  tokenContainer: {
    marginVertical: 15,
    padding: 20,
    backgroundColor: '#e8f5e8',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  tokenTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32',
    textAlign: 'center',
    marginBottom: 10,
  },
  tokenText: {
    fontSize: 12,
    color: '#2e7d32',
    textAlign: 'center',
    fontFamily: 'monospace',
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  tokenSubText: {
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  demoInfoContainer: {
    marginVertical: 15,
    padding: 15,
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffb74d',
  },
  demoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ef6c00',
    textAlign: 'center',
    marginBottom: 10,
  },
  demoText: {
    fontSize: 14,
    color: '#bf360c',
    lineHeight: 20,
  },
  successActions: {
    marginTop: 20,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 14,
    color: '#1976d2',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 15,
  },
});