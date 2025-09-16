// Direct VLens API Test
// Based on official documentation: https://didocv2.vlens.co/reference/api-reference/verify-id

const axios = require('axios');

// Configuration - use same values as the working login
const API_URL = "https://api.vlenseg.com/api/DigitalIdentity/verify/id/front";
const API_KEY = "Hff86hzydJB553G5v48g7k4mTDYIzgCyrdFAXpyk";

// You need to replace this with the actual access token from your successful login
const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI3NTA3OTYiLCJBc3BOZXQuSWRlbnRpdHkuU2VjdXJpdHlTdGFtcCI6IllGRVhNVlpYT0tBSUhPMldLUDVYR0s2STdCM0pWVFYzIiwicm9sZSI6IkJ1c2luZXNzUmVxdWVzdFVzZXIiLCJUZW5hbnRJZCI6IjE1NTciLCJqdGkiOiJiNTcyODg4ZS00MTRjLTRkNDAtYWQ4Ni0zMmRhMmNmOTI2NDQiLCJpYXQiOjE3NTgwMTg2NzgsInRva2VuX3ZhbGlkaXR5X2tleSI6IjI2OGQ4NTUzLTg4OGEtNGQ5My1iZjJhLTQwZWZkOGQxYWZmMSIsInVzZXJfaWRlbnRpZmllciI6Ijc1MDc5NkAxNTU3IiwidG9rZW5fdHlwZSI6IjAiLCJyZWZyZXNoX3Rva2VuX3ZhbGlkaXR5X2tleSI6IjlkYThjNjE5LWQ5NWItNGYyNy1hNjE5LWY5OTc2YWJiNTk3NiIsImRldmljZV9pbWVpIjoiMTIzNDU2Nzg5MDEyMzQ1IiwibmJmIjoxNzU4MDE4Njc4LCJleHAiOjE3NTgwMTk1NzgsImlzcyI6IlZsZW5zIiwiYXVkIjoiVmxlbnMifQ.kpPpsRUH_zOJq1AMQWAPSTJTepWvVIfVE3uIpbb2ziQ";

// Generate proper UUID v4
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

const TRANSACTION_ID = generateUUID(); // This will generate proper UUID like "f47ac10b-58cc-4372-a567-0e02b2c3d479"

// Test with minimal parameters (as per official docs example)
const headers = {
    'Content-Type': 'application/json',
    'ApiKey': API_KEY,
    'Authorization': `Bearer ${ACCESS_TOKEN}`
};

// Minimal request body (using small base64 test image)
const testImageBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

const data = {
    transaction_id: TRANSACTION_ID,
    image: testImageBase64
};

console.log('🧪 DIRECT API TEST - Official VLens Documentation Format');
console.log('🔗 URL:', API_URL);
console.log('📋 Headers:', headers);
console.log('📦 Body:', { ...data, image: data.image.substring(0, 50) + '...' });

axios.post(API_URL, data, { headers })
    .then(response => {
        console.log('✅ SUCCESS! API call worked with minimal parameters');
        console.log('📊 Response:', response.data);
    })
    .catch(error => {
        console.log('❌ FAILED! Same error as SDK');
        if (error.response) {
            console.log('🔢 Status:', error.response.status);
            console.log('📝 Error:', error.response.data);
        } else {
            console.log('📝 Error:', error.message);
        }
    });

// Test 2: With all optional parameters included
const dataWithAllParams = {
    image: testImageBase64,
    transaction_id: generateUUID(),
    client_transaction_id: generateUUID(),
    request_id: generateUUID(),
    name_check_value: "test name",
    country: "EG",
    getExtractedData: true
};

console.log('\n🧪 DIRECT API TEST 2 - With All Optional Parameters');
axios.post(API_URL, dataWithAllParams, { headers })
    .then(response => {
        console.log('✅ SUCCESS! API call worked with all parameters');
        console.log('📊 Response:', response.data);
    })
    .catch(error => {
        console.log('❌ FAILED! Error with all parameters');
        if (error.response) {
            console.log('🔢 Status:', error.response.status);
            console.log('📝 Error:', error.response.data);
        } else {
            console.log('📝 Error:', error.message);
        }
    });