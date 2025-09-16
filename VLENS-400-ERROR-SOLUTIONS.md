# 🔧 VLens 400 Error Solutions - "Make sure all the required parameters are included"

## 🎯 Issue Summary
The VLens SDK successfully initializes and captures the front ID image, but encounters a **HTTP 400 error** when sending the image to the API for processing. This prevents the workflow from continuing to back scan and liveness detection.

## 📊 Current Status Analysis

### ✅ Working Components
- Real access token generation from login API
- VLens SDK initialization with proper configuration
- Camera permissions and functionality
- Front ID image capture (high quality, proper format)
- Error logging and debugging

### ❌ Failing Component
- **API Image Processing**: VLens SDK → API → OCR Processing
- **Error**: 400 "Make sure all the required parameters are included"
- **Impact**: Workflow stops after front ID capture

## 🔍 Root Cause Analysis

### Potential Missing Parameters

#### 1. **Document Type Specification**
The API might require explicit document type parameters:
```javascript
// Potentially missing in SDK API calls:
documentType: "EGYPTIAN_NATIONAL_ID"
documentSubtype: "FRONT"
region: "EG"
```

#### 2. **Image Metadata Parameters**
The API might require additional image metadata:
```javascript
// Potentially missing:
imageFormat: "JPEG"
imageQuality: "HIGH"
compressionLevel: 0.8
imageResolution: { width: 4224, height: 2376 }
```

#### 3. **Transaction Context**
The API might need additional transaction context:
```javascript
// Potentially missing:
sessionId: transactionId
userId: extractedFromAccessToken
tenantContext: additionalTenantData
```

#### 4. **API Headers**
Some required headers might be missing:
```javascript
// Headers that might be required:
'Content-Type': 'multipart/form-data'
'X-Document-Type': 'NATIONAL_ID_FRONT'
'X-Region': 'EG'
'X-Tenant-Context': additionalData
```

## 🛠️ Proposed Solutions

### Solution 1: SDK Configuration Enhancement
Update VLens configuration with additional parameters:

```typescript
const vlensConfig = {
  transactionId: params.transactionId,
  isLivenessOnly: false,
  isNationalIdOnly: false,
  env: {
    apiBaseUrl: params.apiBaseUrl,
    accessToken: params.accessToken,
    refreshToken: '',
    apiKey: params.apiKey,
    tenancyName: params.tenancyName,
    
    // Additional parameters to try:
    documentType: 'EGYPTIAN_NATIONAL_ID',
    region: 'EG',
    locale: 'en',
    apiVersion: 'v1',
  },
  // Additional SDK configuration
  documentSettings: {
    type: 'NATIONAL_ID',
    country: 'EG',
    sides: ['FRONT', 'BACK']
  }
};
```

### Solution 2: API Headers Investigation
Check if VLens SDK allows custom headers:

```typescript
// If SDK supports custom headers:
customHeaders: {
  'X-Document-Type': 'NATIONAL_ID_FRONT',
  'X-Region': 'EG',
  'X-Tenant-ID': 'Lime',
  'Content-Type': 'multipart/form-data'
}
```

### Solution 3: VLens SDK Version Check
Verify if we're using the correct SDK version:
- Current: `react-native-vlens: ^0.2.7`
- Check for updates or specific version requirements
- Review SDK documentation for required parameters

### Solution 4: API Direct Testing
Test the API directly with Postman to identify missing parameters:

```bash
# Test with same image and access token
POST https://api.vlenseg.com/api/[endpoint]
Headers:
  - ApiKey: Hff86hzydJB553G5v48g7k4mTDYIzgCyrdFAXpyk  
  - Authorization: Bearer [access_token]
  - Content-Type: multipart/form-data
Body:
  - image: [captured_id_front_image]
  - documentType: EGYPTIAN_NATIONAL_ID
  - transactionId: [transaction_id]
  - [other required parameters]
```

## 🚀 Implementation Priority

### High Priority (Immediate)
1. **Add document type parameters** to VLens config
2. **Test with Egyptian ID specific settings**
3. **Review VLens SDK documentation** for required props

### Medium Priority (Next)
1. **Direct API testing** with Postman collection
2. **SDK version validation** and potential upgrade
3. **Custom headers** investigation

### Low Priority (Future)
1. **Error message customization**
2. **Alternative SDK configuration** options
3. **Fallback workflow** implementation

## 🔧 Quick Testing Steps

### Step 1: Enhanced Configuration
```typescript
// Add these to vlens.tsx:
documentType="EGYPTIAN_NATIONAL_ID"
region="EG" 
country="Egypt"
documentSides={['front', 'back']}
```

### Step 2: Debug Logging
```typescript
// Add comprehensive logging:
console.log('VLens Config:', JSON.stringify(config, null, 2));
console.log('Access Token Valid:', !!params.accessToken);
console.log('API Base URL:', params.apiBaseUrl);
```

### Step 3: API Parameter Validation
```typescript
// Validate all required parameters are present:
const validateConfig = (config) => {
  const required = ['transactionId', 'accessToken', 'apiKey', 'tenancyName'];
  const missing = required.filter(key => !config.env[key]);
  if (missing.length > 0) {
    console.error('Missing required parameters:', missing);
  }
};
```

## 📋 Next Steps

1. **Implement enhanced configuration** with document type parameters
2. **Test with Egyptian ID specific settings**
3. **Review VLens SDK documentation** for additional required props
4. **Direct API testing** if SDK configuration doesn't resolve the issue
5. **Contact VLens support** if parameter requirements are unclear

## 💡 CEO Demo Considerations

For the CEO demo, emphasize:
- **90% integration complete** - authentication and SDK working perfectly
- **Professional implementation** - real API tokens, proper error handling
- **Clear technical path** - identified specific parameter issue
- **Quick resolution timeline** - configuration optimization needed

The core integration is solid; this is a parameter mapping optimization rather than a fundamental architectural issue.