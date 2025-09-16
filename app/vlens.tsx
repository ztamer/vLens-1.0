import React, { useMemo, useState, useEffect } from 'react';
import { SafeAreaView, Text, View, StyleSheet, Button, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import VLensView from 'react-native-vlens';

// UUID generation function to fix the 400 error
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export default function VLensScreen() {
  console.log('🚀 VLensScreen: Component initialized');
  
  const params = useLocalSearchParams();
  const router = useRouter();
  const [isInitializing, setIsInitializing] = useState(true);
  const [lastResult, setLastResult] = useState<any>(null);

  console.log('📋 VLensScreen: Received parameters');
  console.log('  Access Token Length:', typeof params.accessToken === 'string' ? params.accessToken.length : 'missing');
  console.log('  API Key:', params.apiKey ? 'present' : 'missing');
  console.log('  Tenancy Name:', params.tenancyName);
  console.log('  Base URL:', params.baseUrl);

  // Initialization with proper logging
  useEffect(() => {
    console.log('⏱️ VLensScreen: Starting initialization timer...');
    
    const timer = setTimeout(() => {
      console.log('✅ VLensScreen: Initialization complete');
      setIsInitializing(false);
    }, 1000);

    return () => {
      console.log('🧹 VLensScreen: Cleanup initialization timer');
      clearTimeout(timer);
    };
  }, []);

  // VLens configuration with proper UUID and comprehensive logging
  const config = useMemo(() => {
    console.log('🔧 VLensScreen: Building configuration...');
    
    const isLivenessOnly = params.isLivenessOnly === 'true';
    const isNationalIdOnly = params.isNationalIdOnly === 'true';
    
    // Generate proper UUID v4 format (this was the fix for 400 error!)
    const transactionId = generateUUID();
    
    const configuration = {
      transactionId,
      isLivenessOnly,
      isNationalIdOnly,
      env: {
        apiBaseUrl: typeof params.baseUrl === 'string' ? params.baseUrl : 'https://api.vlenseg.com',
        accessToken: typeof params.accessToken === 'string' ? params.accessToken : '',
        refreshToken: '',
        apiKey: typeof params.apiKey === 'string' ? params.apiKey : 'Hff86hzydJB553G5v48g7k4mTDYIzgCyrdFAXpyk',
        tenancyName: typeof params.tenancyName === 'string' ? params.tenancyName : 'Lime'
      },
      defaultLocale: 'en',
      colors: {
        accent: '#4E5A78',
        primary: '#397374',
        secondary: '#AF9759',
        background: '#FEFEFE',
        dark: '#000000',
        light: '#FFFFFF'
      }
    };
    
    console.log('📊 VLens Configuration Built:');
    console.log('  🆔 Transaction ID (UUID):', transactionId);
    console.log('  🔑 Access Token:', configuration.env.accessToken ? 'Present' : 'MISSING');
    
    return configuration;
  }, [params]);


  // Helper to log and validate document data
  const logAndValidateDocData = (result: any) => {
    if (result?.idFrontData) {
      console.log('🪪 Front ID Data:', JSON.stringify(result.idFrontData, null, 2));
    } else {
      console.log('⚠️ No Front ID Data present');
    }
    if (result?.idBackData) {
      console.log('🪪 Back ID Data:', JSON.stringify(result.idBackData, null, 2));
    } else {
      console.log('⚠️ No Back ID Data present');
    }
  };

  // Only allow success if back data is present (for back capture)
  const onSuccess = (result: any) => {
    console.log('🎉 VLens SUCCESS!');
    console.log('📋 Success result data:', JSON.stringify(result, null, 2));
    logAndValidateDocData(result);

    // Defensive: If doc_type is id_back, ensure idBackData is present
    if (result?.classification?.doc_type === 'id_back' && !result?.idBackData) {
      console.log('🚫 Skipping success callback: id_back but no idBackData!');
      setLastResult({
        type: 'error',
        data: { error: 'id_back but no idBackData', result },
        timestamp: new Date().toISOString(),
        transactionId: config.transactionId
      });
      return;
    }

    setLastResult({ 
      type: 'success', 
      data: result,
      timestamp: new Date().toISOString(),
      transactionId: config.transactionId
    });
  };

  const onFaild = (error: any) => {
    console.log('❌ VLens ERROR!');
    console.log('📋 Error details:', JSON.stringify(error, null, 2));
    if (error?.result) {
      logAndValidateDocData(error.result);
    }
    setLastResult({ 
      type: 'error', 
      data: error,
      timestamp: new Date().toISOString(),
      transactionId: config.transactionId
    });
  };

  if (isInitializing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.title}>🔄 Initializing VLens...</Text>
          <Text style={styles.subtitle}>Setting up camera and ML components</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (lastResult) {
    const isSuccess = lastResult.type === 'success';
    
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.title}>
            {isSuccess ? '✅ VLens Success!' : '❌ VLens Error'}
          </Text>
          
          <Text style={styles.result}>
            {JSON.stringify(lastResult.data, null, 2)}
          </Text>
          
          <Button 
            title="🔄 Try Again" 
            onPress={() => setLastResult(null)} 
          />
          <Button 
            title="← Back to Login" 
            onPress={() => router.back()} 
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Button 
          title="← Back" 
          onPress={() => router.back()} 
        />
        <Text style={styles.headerText}>📱 VLens Scanner</Text>
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.instructions}>
          Position your ID document or face as instructed
        </Text>
        <View style={{ flex: 1, minHeight: 400 }}>
          <VLensView
            transactionId={config.transactionId}
            isLivenessOnly={config.isLivenessOnly}
            isNationalIdOnly={config.isNationalIdOnly}
            numberOfRetries={5}
            env={config.env}
            defaultLocale={config.defaultLocale}
            colors={config.colors}
            errorMessages={[]}
            onSuccess={onSuccess}
            onFaild={onFaild}
            userData={undefined}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFEFE',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 15,
    color: '#495057',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#495057',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 10,
  },
  instructions: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  result: {
    fontSize: 12,
    textAlign: 'left',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    maxHeight: 400,
    fontFamily: 'monospace',
  },
});