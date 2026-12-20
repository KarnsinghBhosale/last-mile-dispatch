import { Response } from 'express';
import db from '../services/db.js';
import { AuthRequest } from '../middleware/auth.js';

export class RateCardController {
  static async configureRateCard(req: AuthRequest, res: Response) {
    try {
      const { orderType, baseWeight, baseRate, additionalWeightRate, interZoneMultiplier, codSurcharge } = req.body;

      if (!orderType || !['B2B', 'B2C'].includes(orderType)) {
        res.status(400).json({ error: 'Order type must be B2B or B2C.' });
        return;
      }

      if (![baseWeight, baseRate, additionalWeightRate, interZoneMultiplier, codSurcharge]
          .every(value => Number.isFinite(value) && value >= 0) || !baseWeight || !interZoneMultiplier) {
        res.status(400).json({ error: 'Use positive weights and multipliers and non-negative charges.' });
        return;
      }

      const rates = { baseWeight, baseRate, additionalWeightRate, interZoneMultiplier, codSurcharge };
      const rateCard = await db.rateCard.upsert({
        where: { orderType },
        update: rates,
        create: { orderType, ...rates },
      });

      res.status(200).json(rateCard);
    } catch (error) {
      console.error('Configure Rate Card Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getRateCards(req: AuthRequest, res: Response) {
    try {
      const rateCards = await db.rateCard.findMany();
      res.status(200).json(rateCards);
    } catch (error) {
      console.error('Get Rate Cards Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
}
