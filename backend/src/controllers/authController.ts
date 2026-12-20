import type { Prisma } from '@prisma/client';
import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../services/db.js';
import { AuthRequest } from '../middleware/auth.js';

import { JWT_SECRET } from '../config.js';

export class AuthController {
  static async register(req: AuthRequest, res: Response) {
    try {
      const { email, password, name, role } = req.body;

      if (!email || !password || !name || !role) {
        res.status(400).json({ error: 'All fields (email, password, name, role) are required.' });
        return;
      }

      if (!['CUSTOMER', 'AGENT'].includes(role)) {
        res.status(400).json({ error: 'Invalid role. Must be CUSTOMER or AGENT.' });
        return;
      }

      // Check if email already exists
      const existingUser = await db.user.findUnique({ where: { email } });
      if (existingUser) {
        res.status(400).json({ error: 'User with this email already exists.' });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      // Create agent fields if registering an agent
      const agentData = role === 'AGENT' ? {
        agentStatus: 'AVAILABLE',
        latitude: 19.076, // Default mock starting coordinates (Mumbai center)
        longitude: 72.877
      } : {};

      const user = await db.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          role: role as 'ADMIN' | 'CUSTOMER' | 'AGENT',
          ...agentData
        },
      });

      // Generate JWT
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          agentStatus: user.agentStatus,
        },
      });
    } catch (error) {
      console.error('Register Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async login(req: AuthRequest, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const user = await db.user.findUnique({ where: { email } });
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(200).json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          agentStatus: user.agentStatus,
          currentZoneId: user.currentZoneId,
          latitude: user.latitude,
          longitude: user.longitude,
        },
      });
    } catch (error) {
      console.error('Login Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getMe(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized.' });
        return;
      }

      const user = await db.user.findUnique({
        where: { id: req.user.id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          agentStatus: true,
          currentZoneId: true,
          latitude: true,
          longitude: true,
          currentZone: true,
        },
      });

      res.status(200).json(user);
    } catch (error) {
      console.error('Get Profile Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async toggleAgentStatus(req: AuthRequest, res: Response) {
    try {
      if (!req.user || req.user.role !== 'AGENT') {
        res.status(403).json({ error: 'Only agents can toggle status.' });
        return;
      }

      const { agentStatus, currentZoneId, latitude, longitude } = req.body;

      if (agentStatus && !['AVAILABLE', 'BUSY', 'OFFLINE'].includes(agentStatus)) {
        res.status(400).json({ error: 'Invalid agent status. Must be AVAILABLE, BUSY, or OFFLINE.' });
        return;
      }

      const updateData: Prisma.UserUncheckedUpdateInput = {};
      if (agentStatus) updateData.agentStatus = agentStatus;
      if (currentZoneId != null && (typeof currentZoneId !== 'string' ||
          !await db.zone.findUnique({ where: { id: currentZoneId } }))) {
        res.status(400).json({ error: 'Unknown delivery zone.' });
        return;
      }
      if (currentZoneId !== undefined) updateData.currentZoneId = currentZoneId;
      if (latitude !== undefined) updateData.latitude = parseFloat(latitude);
      if (longitude !== undefined) updateData.longitude = parseFloat(longitude);

      const updatedUser = await db.user.update({
        where: { id: req.user.id },
        data: updateData,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          agentStatus: true,
          currentZoneId: true,
          latitude: true,
          longitude: true,
        },
      });

      res.status(200).json(updatedUser);
    } catch (error) {
      console.error('Toggle Agent Status Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  static async getAgents(req: AuthRequest, res: Response) {
    try {
      const agents = await db.user.findMany({
        where: { role: 'AGENT' },
        select: {
          id: true,
          email: true,
          name: true,
          agentStatus: true,
          currentZoneId: true,
          latitude: true,
          longitude: true,
          currentZone: {
            select: {
              name: true,
            },
          },
        },
      });
      res.status(200).json(agents);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch agents.' });
    }
  }
}
