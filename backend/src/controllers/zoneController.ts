import type { Prisma } from '@prisma/client';
import { Response } from 'express';
import db from '../services/db.js';
import { AuthRequest } from '../middleware/auth.js';

export class ZoneController {
  static async createZone(req: AuthRequest, res: Response) {
    try {
      const { name, pincodes } = req.body;

      if (!name) {
        res.status(400).json({ error: 'Zone name is required.' });
        return;
      }

      // Format pincodes: trim whitespace
      const formattedPincodes = Array.isArray(pincodes)
        ? pincodes.map((p: string) => p.trim())
        : [];

      // Check if name is taken
      const existingZone = await db.zone.findUnique({ where: { name } });
      if (existingZone) {
        res.status(400).json({ error: 'Zone with this name already exists.' });
        return;
      }

      const zone = await db.zone.create({
        data: {
          name,
          pincodes: formattedPincodes,
        },
      });

      res.status(201).json(zone);
    } catch (error) {
      console.error('Create Zone Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getZones(req: AuthRequest, res: Response) {
    try {
      const zones = await db.zone.findMany({
        orderBy: { name: 'asc' },
      });
      res.status(200).json(zones);
    } catch (error) {
      console.error('Get Zones Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async updateZone(req: AuthRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { name, pincodes } = req.body;

      const zone = await db.zone.findUnique({ where: { id } });
      if (!zone) {
        res.status(404).json({ error: 'Zone not found.' });
        return;
      }

      const updateData: Prisma.ZoneUpdateInput = {};
      if (name) {
        // Check duplicate name
        const duplicate = await db.zone.findFirst({
          where: { name, NOT: { id } },
        });
        if (duplicate) {
          res.status(400).json({ error: 'Another zone has this name.' });
          return;
        }
        updateData.name = name;
      }

      if (pincodes !== undefined) {
        updateData.pincodes = Array.isArray(pincodes)
          ? pincodes.map((p: string) => p.trim())
          : [];
      }

      const updatedZone = await db.zone.update({
        where: { id },
        data: updateData,
      });

      res.status(200).json(updatedZone);
    } catch (error) {
      console.error('Update Zone Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async deleteZone(req: AuthRequest, res: Response) {
    try {
      const id = req.params.id as string;

      const zone = await db.zone.findUnique({ where: { id } });
      if (!zone) {
        res.status(404).json({ error: 'Zone not found.' });
        return;
      }

      // Check if agents are assigned to this zone
      const associatedUsers = await db.user.findFirst({
        where: { currentZoneId: id },
      });

      if (associatedUsers) {
        res.status(400).json({ error: 'Cannot delete zone. There are delivery agents assigned to this zone.' });
        return;
      }

      // Check if orders are in this zone
      const associatedOrders = await db.order.findFirst({
        where: {
          OR: [{ pickupZoneId: id }, { dropZoneId: id }],
        },
      });

      if (associatedOrders) {
        res.status(400).json({ error: 'Cannot delete zone. There are orders linked to this zone.' });
        return;
      }

      await db.zone.delete({ where: { id } });
      res.status(200).json({ message: 'Zone deleted successfully.' });
    } catch (error) {
      console.error('Delete Zone Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }
}
