import axios from 'axios';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

// CCTV device IDs from the device list
const cctvDevices = [
  { name: "MPSp- Industrial Park", hid: "c8155800002f" },
  { name: "MPSp-Depo BBST 1", hid: "c81558000137" },
  { name: "MPSp-Depo BBST 2", hid: "c81558000086" },
  { name: "MPSp-Depo Putra Perdana 1", hid: "c8155800004c" },
  { name: "MPSp-Depo Putra Perdana 2", hid: "c81559000094" },
  { name: "MPSp-JPS 1", hid: "c81558000035" },
  { name: "MPSp-Kapal Korek 1", hid: "c815580000d1" },
  { name: "MPSp-Kapal Korek 2", hid: "c81558000139" },
  { name: "MPSp-KG SG Melut", hid: "c81558000084" },
  { name: "MPSp-Rambutan Kg. Sg. Buah Dua", hid: "c81558000031" },
  { name: "MPSp-Sg Pelek", hid: "c815580000ac" },
  { name: "MPSp-Taman Ixora", hid: "c81558000051" },
  { name: "MPSp-Tepi Lombong Batu Satu", hid: "c815580000d9" },
  { name: "MPSp-Tmn Dahlia 1", hid: "c81558000180" },
  { name: "MPSp-Tmn Seri Delima", hid: "c8155800016c" },
  { name: "MPSp06-C01 APEC Bomba", hid: "c81559000091" },
  { name: "MPSp06-C02 Hospital Cyberjaya", hid: "c81558000122" },
  { name: "MPSp06-C03 Persiaran Semarak Api", hid: "c8155900008e" },
  { name: "MPSp06-C04 Radius Cyberjaya", hid: "c8155900008f" },
  { name: "MPSp06-C05 Setia Eco Glades", hid: "c815580001e1" },
  { name: "MPSp06-C06 Stesen MRT Cyberjaya", hid: "c81559000093" },
  { name: "MPSp06-C07 Medan Seroja", hid: "c815050004f6" },
  { name: "MPSp06-C08 Perhentian Bas Seroja", hid: "c815050004f9" },
  { name: "MPSp06-C09 Psr Mlm Seroja", hid: "c815050004f5" },
  { name: "MPSp06-C10 Simpang Seroja", hid: "c815050004de" },
];

const API_BASE_URL = 'http://localhost:3001';
const TEST_TIMEOUT = 60000; // 60 seconds

// Device IDs that should use TOKEN_15
const DEVICES_NEEDING_TOKEN_15 = [
  'c8155800002f', 'c81558000137', 'c81558000086', 'c8155800004c', 'c81559000094',
  'c81558000035', 'c815580000d1', 'c81558000139', 'c81558000084', 'c81558000031',
  'c815580000ac', 'c81558000051', 'c815580000d9', 'c81558000180', 'c8155800016c',
];

/**
 * Get expected token type for a device
 */
function getExpectedTokenType(deviceId: string): string {
  const normalizedId = String(deviceId).trim().toLowerCase();
  return DEVICES_NEEDING_TOKEN_15.includes(normalizedId) ? 'TOKEN_15' : 'TOKEN';
}

/**
 * Test CCTV snapshot for a single device
 */
async function testDeviceSnapshot(device: { name: string; hid: string }): Promise<{ success: boolean; duration: number }> {
  const expectedTokenType = getExpectedTokenType(device.hid);
  
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Testing: ${device.name} (${device.hid})`);
  console.log(`Expected Token: ${expectedTokenType}`);
  console.log(`${'='.repeat(80)}`);

  const startTime = Date.now();
  
  try {
    // Test via our Express.js API
    const response = await axios.get(`${API_BASE_URL}/api/cctv-snapshot/${device.hid}`, {
      timeout: TEST_TIMEOUT,
    });

    const duration = Date.now() - startTime;

    if (response.data.success) {
      const imageData = response.data.image || response.data.picBase64;
      const imageSize = imageData ? Math.round(imageData.length / 1024) : 0;
      
      console.log(`✅ SUCCESS`);
      console.log(`   Status: ${response.data.status}`);
      console.log(`   Device ID: ${response.data.deviceid}`);
      console.log(`   Device Name: ${response.data.devicename}`);
      console.log(`   Image Size: ${imageSize} KB`);
      console.log(`   Response Time: ${duration}ms`);
      console.log(`   Token Used: ${expectedTokenType} (backend auto-selected)`);
      console.log(`   Image Preview: ${imageData ? imageData.substring(0, 50) + '...' : 'N/A'}`);
      return { success: true, duration };
    } else {
      console.log(`❌ FAILED`);
      console.log(`   Status: ${response.data.status}`);
      console.log(`   Message: ${response.data.msg || 'Unknown error'}`);
      console.log(`   Response Time: ${duration}ms`);
      console.log(`   Token Used: ${expectedTokenType} (backend auto-selected)`);
      return { success: false, duration };
    }
  } catch (error: any) {
    const duration = Date.now() - startTime;
    console.log(`❌ ERROR`);
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data?.msg || error.message}`);
      console.log(`   Token Used: ${expectedTokenType} (backend auto-selected)`);
      if (error.response.data) {
        console.log(`   Response:`, JSON.stringify(error.response.data, null, 2));
      }
    } else if (error.request) {
      console.log(`   Error: No response received`);
      console.log(`   Message: ${error.message}`);
      console.log(`   Token Used: ${expectedTokenType} (backend auto-selected)`);
    } else {
      console.log(`   Error: ${error.message}`);
      console.log(`   Token Used: ${expectedTokenType} (backend auto-selected)`);
    }
    return { success: false, duration };
  }
}

/**
 * Test all devices one by one
 */
async function testAllDevices() {
  console.log('\n🚀 Starting CCTV Snapshot API Tests');
  console.log(`📡 API Base URL: ${API_BASE_URL}`);
  console.log(`📋 Total Devices: ${cctvDevices.length}`);
  console.log(`⏱️  Timeout: ${TEST_TIMEOUT / 1000}s per device\n`);

  const results = {
    success: 0,
    failed: 0,
    errors: 0,
  };

  for (let i = 0; i < cctvDevices.length; i++) {
    const device = cctvDevices[i];
    console.log(`\n[${i + 1}/${cctvDevices.length}]`);
    
    const result = await testDeviceSnapshot(device);
    
    if (result.success) {
      results.success++;
    } else {
      results.failed++;
    }
    
    // Wait 1 second between requests to avoid overwhelming the API
    if (i < cctvDevices.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  // Count devices by token type
  const token15Devices = cctvDevices.filter(d => DEVICES_NEEDING_TOKEN_15.includes(d.hid.toLowerCase())).length;
  const tokenDevices = cctvDevices.length - token15Devices;

  console.log(`\n${'='.repeat(80)}`);
  console.log(`📊 Test Summary`);
  console.log(`   Total Devices: ${cctvDevices.length}`);
  console.log(`   ✅ Success: ${results.success}`);
  console.log(`   ❌ Failed: ${results.failed}`);
  console.log(`   ⚠️  Errors: ${results.errors}`);
  console.log(``);
  console.log(`🔑 Token Usage:`);
  console.log(`   TOKEN_15 devices: ${token15Devices} (should use CCTV_API_TOKEN_15)`);
  console.log(`   TOKEN devices: ${tokenDevices} (should use CCTV_API_TOKEN)`);
  console.log(`${'='.repeat(80)}\n`);
}

// Run tests
testAllDevices().catch(console.error);

