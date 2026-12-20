import { RateEngineService } from './services/rateEngine.js';
import db from './services/db.js';

async function runTests() {
  console.log('🧪 Starting Programmatic Rate Engine Verification Tests...');

  try {
    // Read the seeded fixtures without modifying configured rates or zones.

    // --- TEST CASE 1: Intra-zone, Actual Weight > Volumetric Weight, Prepaid ---
    console.log('\n--- Running Test Case 1 ---');
    // Input Specs:
    // L=10, W=10, H=10 -> Volumetric = 0.2 kg. Actual = 1.5 kg.
    // Chargeable weight = max(1.5, 0.2) = 1.5 kg. (Below base weight of 2kg)
    // Pickup = 400001, Drop = 400002 (Both in West Zone -> Intra-zone)
    // Cost = Base rate (60.0) + Extra weight (0) = 60.0. Multiplier = 1.0. COD = 0.
    // Expected Total = ₹60.00
    const test1 = await RateEngineService.calculateRate({
      length: 10,
      width: 10,
      height: 10,
      actualWeight: 1.5,
      orderType: 'B2C',
      paymentType: 'PREPAID',
      pickupPincode: '400001',
      dropPincode: '400002'
    });
    console.log(`Chargeable Weight: ${test1.chargeableWeight} kg (Expected: 1.5)`);
    console.log(`Base Charge: ₹${test1.baseCharge} (Expected: 60.0)`);
    console.log(`Total Charge: ₹${test1.totalCharge} (Expected: 60.0)`);
    if (test1.totalCharge === 60) {
      console.log('🟢 Test Case 1: PASSED');
    } else {
      console.error('🔴 Test Case 1: FAILED');
      process.exit(1);
    }

    // --- TEST CASE 2: Inter-zone, Volumetric Weight > Actual Weight, COD ---
    console.log('\n--- Running Test Case 2 ---');
    // Input Specs:
    // L=40, W=30, H=20 -> Volumetric = (40*30*20)/5000 = 4.8 kg. Actual = 2.0 kg.
    // Chargeable weight = max(2.0, 4.8) = 4.8 kg.
    // Extra weight = 4.8 - 2.0 (base) = 2.8 kg.
    // Extra weight rate charge = 2.8 * 12.0 = ₹33.6
    // Base rate + weight charge = 60 + 33.6 = ₹93.6
    // Pickup = 400001 (West), Drop = 560001 (South) -> Inter-zone (multiplier = 1.3)
    // Multiplied charge = 93.6 * 1.3 = ₹121.68
    // COD surcharge = ₹15.00
    // Expected Total = 121.68 + 15 = ₹136.68
    const test2 = await RateEngineService.calculateRate({
      length: 40,
      width: 30,
      height: 20,
      actualWeight: 2.0,
      orderType: 'B2C',
      paymentType: 'COD',
      pickupPincode: '400001',
      dropPincode: '560001'
    });
    console.log(`Chargeable Weight: ${test2.chargeableWeight} kg (Expected: 4.8)`);
    console.log(`Weight Surcharge: ₹${test2.weightCharge} (Expected: 33.6)`);
    console.log(`Zone Multiplier Applied: ${test2.zoneMultiplierApplied} (Expected: 1.3)`);
    console.log(`COD Surcharge: ₹${test2.codSurcharge} (Expected: 15.0)`);
    console.log(`Total Charge: ₹${test2.totalCharge} (Expected: 136.68)`);
    if (Math.abs(test2.totalCharge - 136.68) < 0.01) {
      console.log('🟢 Test Case 2: PASSED');
    } else {
      console.error('🔴 Test Case 2: FAILED');
      process.exit(1);
    }

    console.log('\n🌟 All programmatic rate engine tests PASSED successfully!\n');
  } catch (error) {
    console.error('🔴 Test Execution encountered an error:', error);
    process.exit(1);
  }
}

runTests();
