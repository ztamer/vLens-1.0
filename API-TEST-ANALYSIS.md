# 🔧 API Test Script - Verify VLens Access Token

## Found the Issue! 🎯

After reviewing the Postman collection, I identified that the VLens API requires these headers for `/api/DigitalIdentity/verify/id/front`:

### Required Headers (from Postman Global Script):
```javascript
Authorization: Bearer ${accessToken}  ✅ VLens SDK uses this
ApiKey: ${apiKey}                     ✅ VLens SDK uses this  
TenancyName: ${tenancyName}          ❓ Commented out in Postman, might be required
```

### Required Body Parameters:
```json
{
  "transaction_id": "uuid",           ✅ VLens SDK provides this
  "image": "base64_string",           ✅ VLens SDK provides this
  "client_transaction_id": "string",  ❌ OPTIONAL - might be missing
  "request_id": "string"              ❌ OPTIONAL - might be missing
}
```

## The 400 Error Root Cause

The **"Make sure all the required parameters are included"** error suggests that the VLens SDK is either:

1. **Missing optional parameters** that are actually required
2. **Not sending TenancyName header** (even though it's commented out in Postman)
3. **Using wrong parameter format** for transaction_id or image

## Quick Test

Let me create a test to verify our access token works directly with the API:

```bash
curl -X POST "https://api.vlenseg.com/api/DigitalIdentity/verify/id/front" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "ApiKey: Hff86hzydJB553G5v48g7k4mTDYIzgCyrdFAXpyk" \
  -H "TenancyName: Lime" \
  -d '{
    "transaction_id": "test-12345",
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
  }'
```

## Potential Solutions

### Solution 1: VLens SDK Configuration
The VLens SDK might have configuration options we're not setting. Let me check for additional props.

### Solution 2: TenancyName Header
Even though commented out in Postman, the API might require the TenancyName header.

### Solution 3: Additional Parameters
The SDK might need to send `client_transaction_id` and `request_id` parameters.

### Solution 4: Contact VLens Support
If the SDK doesn't expose the necessary configuration, we may need VLens support to verify the SDK setup.

## Next Steps
1. Test access token directly with API
2. Try adding TenancyName header configuration to VLens SDK
3. Check VLens SDK documentation for additional parameters
4. Contact VLens support if configuration is insufficient