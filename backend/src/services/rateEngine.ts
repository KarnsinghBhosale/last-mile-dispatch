import db from './db.js';

export class RateInputError extends Error {}

export interface RateCalculationInput {
  length: number; // in cm
  width: number; // in cm
  height: number; // in cm
  actualWeight: number; // in kg
  orderType: 'B2B' | 'B2C';
  paymentType: 'PREPAID' | 'COD';
  pickupPincode: string;
  dropPincode: string;
}

export class RateEngineService {
  /**
   * Calculates rate breakdown based on dimensions, weight, pincodes, types
   */
  static async calculateRate(input: RateCalculationInput) {
    const { length, width, height, actualWeight, orderType, paymentType, pickupPincode, dropPincode } = input;

    // Validate inputs
    if (!['B2B', 'B2C'].includes(orderType) || !['COD', 'PREPAID'].includes(paymentType)) {
      throw new RateInputError('Invalid order or payment type.');
    }
    if (typeof pickupPincode !== 'string' || typeof dropPincode !== 'string') {
      throw new RateInputError('Pickup and drop pincodes are required.');
    }
    if (![length, width, height, actualWeight].every(value => Number.isFinite(value) && value > 0)) {
      throw new RateInputError('Dimensions and weight must be greater than zero.');
    }

    // 1. Detect zones
    const pickupZone = await db.zone.findFirst({
      where: {
        pincodes: {
          has: pickupPincode.trim(),
        },
      },
    });

    const dropZone = await db.zone.findFirst({
      where: {
        pincodes: {
          has: dropPincode.trim(),
        },
      },
    });

    if (!pickupZone) {
      throw new RateInputError(`Pickup pincode (${pickupPincode}) is not served by our logistics zones.`);
    }

    if (!dropZone) {
      throw new RateInputError(`Drop pincode (${dropPincode}) is not served by our logistics zones.`);
    }

    // 2. Fetch Rate Card
    const rateCard = await db.rateCard.findUnique({
      where: { orderType },
    });

    if (!rateCard) {
      throw new RateInputError(`Rate card is not configured for order type: ${orderType}.`);
    }

    // 3. Weight Calculations
    const volumetricWeight = (length * width * height) / 5000;
    const chargeableWeight = Math.max(actualWeight, volumetricWeight);

    // 4. Base Charge & Extra Weight Charge
    const baseCharge = rateCard.baseRate;
    let weightCharge = 0;

    if (chargeableWeight > rateCard.baseWeight) {
      const extraWeight = chargeableWeight - rateCard.baseWeight;
      weightCharge = extraWeight * rateCard.additionalWeightRate;
    }

    let zoneCharge = baseCharge + weightCharge;
    let zoneMultiplierApplied = 1.0;

    // 5. Inter-Zone Multiplier
    if (pickupZone.id !== dropZone.id) {
      zoneCharge *= rateCard.interZoneMultiplier;
      zoneMultiplierApplied = rateCard.interZoneMultiplier;
    }

    // 6. COD Surcharge
    const codSurcharge = paymentType === 'COD' ? rateCard.codSurcharge : 0;

    // 7. Total Charge
    const totalCharge = zoneCharge + codSurcharge;

    return {
      volumetricWeight: Number(volumetricWeight.toFixed(3)),
      chargeableWeight: Number(chargeableWeight.toFixed(3)),
      pickupZoneId: pickupZone.id,
      pickupZoneName: pickupZone.name,
      dropZoneId: dropZone.id,
      dropZoneName: dropZone.name,
      baseCharge: Number(baseCharge.toFixed(2)),
      weightCharge: Number(weightCharge.toFixed(2)),
      zoneCharge: Number(zoneCharge.toFixed(2)),
      codSurcharge: Number(codSurcharge.toFixed(2)),
      totalCharge: Number(totalCharge.toFixed(2)),
      zoneMultiplierApplied,
    };
  }
}
