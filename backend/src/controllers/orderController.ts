import { OrderStatus, type Prisma } from '@prisma/client';
import { Response } from 'express';
import db from '../services/db.js';
import { AuthRequest } from '../middleware/auth.js';
import { RateEngineService, RateInputError } from '../services/rateEngine.js';
import { AssignmentService } from '../services/assignment.js';
import { NotificationService } from '../services/notification.js';

function generateTrackingNumber(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(100 + Math.random() * 900); // 3 digit random
  return `LMT-${timestamp}${random}`;
}

export class OrderController {
  /**
   * Estimate order pricing details before submission
   */
  static async estimateRate(req: AuthRequest, res: Response) {
    try {
      const { length, width, height, actualWeight, orderType, paymentType, pickupPincode, dropPincode } = req.body;

      if (
        !length || !width || !height || !actualWeight ||
        !orderType || !paymentType || !pickupPincode || !dropPincode
      ) {
        res.status(400).json({ error: 'All dimensional, weight, pricing type, and pincode details are required for estimation.' });
        return;
      }

      const estimation = await RateEngineService.calculateRate({
        length: Number(length),
        width: Number(width),
        height: Number(height),
        actualWeight: Number(actualWeight),
        orderType,
        paymentType,
        pickupPincode,
        dropPincode,
      });

      res.status(200).json(estimation);
    } catch (error) {
      console.error('Rate Estimation Error:', error);
      if (error instanceof RateInputError) {
        res.status(400).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Could not process order. Please try again.' });
    }
  }

  /**
   * Create and place a new order
   */
  static async createOrder(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized.' });
        return;
      }

      const {
        pickupAddress, pickupPincode,
        dropAddress, dropPincode,
        length, width, height, actualWeight,
        orderType, paymentType,
        customerId // Admin can place orders on behalf of a customer
      } = req.body;

      if (![pickupAddress, dropAddress].every(a => typeof a === 'string' && a.trim())) {
        res.status(400).json({ error: 'Both addresses are required.' });
        return;
      }

      // 1. Authenticate customer or allow admin override
      let finalCustomerId = req.user.id;
      if (req.user.role === 'ADMIN' && customerId) {
        finalCustomerId = customerId;
      }

      // Check if target customer exists
      const targetCustomer = await db.user.findUnique({
        where: { id: finalCustomerId }
      });
      if (!targetCustomer) {
        res.status(404).json({ error: 'Target customer not found.' });
        return;
      }

      // 2. Perform Rate Calculation (will throw if pincodes not supported)
      const pricing = await RateEngineService.calculateRate({
        length: Number(length),
        width: Number(width),
        height: Number(height),
        actualWeight: Number(actualWeight),
        orderType,
        paymentType,
        pickupPincode,
        dropPincode,
      });

      // 3. Create the Order
      const trackingNumber = generateTrackingNumber();

      const order = await db.order.create({
        data: {
          trackingNumber,
          customerId: finalCustomerId,
          pickupAddress,
          pickupPincode,
          pickupZoneId: pricing.pickupZoneId,
          dropAddress,
          dropPincode,
          dropZoneId: pricing.dropZoneId,
          length: Number(length),
          width: Number(width),
          height: Number(height),
          actualWeight: Number(actualWeight),
          volumetricWeight: pricing.volumetricWeight,
          chargeableWeight: pricing.chargeableWeight,
          orderType,
          paymentType,
          baseCharge: pricing.baseCharge,
          weightCharge: pricing.weightCharge,
          zoneCharge: pricing.zoneCharge,
          codSurcharge: pricing.codSurcharge,
          totalCharge: pricing.totalCharge,
          status: 'PENDING',
          trackingHistory: {
            create: {
              status: 'PENDING',
              notes: 'Order submitted and registered in system.',
              actorId: req.user.id,
            },
          },
        },
        include: {
          customer: true,
          pickupZone: true,
          dropZone: true,
        },
      });

      // 5. Trigger notifications (email/SMS to customer)
      await NotificationService.notifyStatusChange(order, 'Order placed successfully.');

      // 6. Trigger Auto-Assignment asynchronously
      // Run auto-assign. We don't block order creation if assignment fails.
      try {
        await AssignmentService.autoAssignOrder(order.id);
      } catch (assignError) {
        console.error(`Auto-assignment failed for order ${trackingNumber}:`, assignError);
      }

      // Fetch freshly assigned order details
      const freshOrder = await db.order.findUnique({
        where: { id: order.id },
        include: {
          customer: { select: { name: true, email: true } },
          agent: { select: { name: true, email: true } },
          pickupZone: true,
          dropZone: true,
        },
      });

      res.status(201).json(freshOrder);
    } catch (error) {
      console.error('Create Order Error:', error);
      if (error instanceof RateInputError) {
        res.status(400).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Could not process order. Please try again.' });
    }
  }

  /**
   * Get single order details along with immutable history logs
   */
  static async getOrderById(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized.' });
        return;
      }

      const id = req.params.id as string;

      const order = await db.order.findUnique({
        where: { id },
        include: {
          customer: { select: { id: true, name: true, email: true } },
          agent: { select: { id: true, name: true, email: true, latitude: true, longitude: true } },
          pickupZone: true,
          dropZone: true,
          trackingHistory: {
            include: {
              actor: { select: { name: true, role: true } },
            },
            orderBy: { timestamp: 'desc' },
          },
        },
      });

      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      // Role check: Customers can only see their own orders
      if (req.user.role === 'CUSTOMER' && order.customerId !== req.user.id) {
        res.status(403).json({ error: 'Access denied: Cannot view another customer\'s order.' });
        return;
      }

      // Role check: Agents can only see their assigned orders
      if (req.user.role === 'AGENT' && order.agentId !== req.user.id) {
        res.status(403).json({ error: 'Access denied: This order is not assigned to you.' });
        return;
      }

      res.status(200).json(order);
    } catch (error) {
      console.error('Get Order ID Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * Get a filtered list of orders
   */
  static async getOrders(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized.' });
        return;
      }

      const status = req.query.status as string | undefined;
      const zoneId = req.query.zoneId as string | undefined;
      const agentId = req.query.agentId as string | undefined;

      const queryConditions: Prisma.OrderWhereInput = {};

      // 1. Role-based scoping
      if (req.user.role === 'CUSTOMER') {
        queryConditions.customerId = req.user.id;
      } else if (req.user.role === 'AGENT') {
        queryConditions.agentId = req.user.id;
      }

      // 2. Additional filters (Admin filters or filter for specific query parameters)
      if (status) {
        if (!Object.hasOwn(OrderStatus, status)) {
          res.status(400).json({ error: 'Unknown status filter.' });
          return;
        }
        queryConditions.status = status as OrderStatus;
      }
      if (zoneId) {
        queryConditions.OR = [
          { pickupZoneId: zoneId },
          { dropZoneId: zoneId },
        ];
      }
      if (agentId && req.user.role === 'ADMIN') {
        queryConditions.agentId = agentId;
      }

      const orders = await db.order.findMany({
        where: queryConditions,
        include: {
          customer: { select: { name: true, email: true } },
          agent: { select: { name: true, email: true } },
          pickupZone: true,
          dropZone: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json(orders);
    } catch (error) {
      console.error('Get Orders Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * Update order status (with lifecycle validation and immutable logger)
   */
  static async updateOrderStatus(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized.' });
        return;
      }

      const id = req.params.id as string;
      const { status, notes } = req.body;

      if (typeof status !== 'string' || !Object.hasOwn(OrderStatus, status) || (notes != null && typeof notes !== 'string')) {
        res.status(400).json({ error: 'Choose a valid status and use text for notes.' });
        return;
      }

      const order = await db.order.findUnique({
        where: { id },
        include: { customer: true, agent: true },
      });

      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      // Validations based on Roles
      if (req.user.role === 'CUSTOMER') {
        res.status(403).json({ error: 'Customers cannot modify order status directly.' });
        return;
      }

      if (req.user.role === 'AGENT') {
        // Agent can only edit assigned orders
        if (order.agentId !== req.user.id) {
          res.status(403).json({ error: 'Access denied: Order is not assigned to you.' });
          return;
        }

        // Validate agent's valid transitions
        // Valid Transitions: PENDING -> ASSIGNED -> PICKED_UP -> IN_TRANSIT -> OUT_FOR_DELIVERY -> DELIVERED / FAILED
        const validTransitions: Record<string, string[]> = {
          ASSIGNED: ['PICKED_UP', 'FAILED'],
          PICKED_UP: ['IN_TRANSIT', 'FAILED'],
          IN_TRANSIT: ['OUT_FOR_DELIVERY', 'FAILED'],
          OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED'],
          FAILED: [], // Wait for customer rescheduling
          DELIVERED: [], // Terminal state
        };

        const currentStatus = order.status;
        const allowedNext = validTransitions[currentStatus] || [];
        if (!allowedNext.includes(status)) {
          res.status(400).json({
            error: `Invalid status transition for agent. Allowed from ${currentStatus}: ${allowedNext.join(', ')}`,
          });
          return;
        }

        // Failed status requires notes/reason
        if (status === 'FAILED' && (!notes || notes.trim() === '')) {
          res.status(400).json({ error: 'Reason notes are required when marking delivery as FAILED.' });
          return;
        }
      }

      // Update Order
      const updateData: Prisma.OrderUpdateInput = { status: status as OrderStatus };
      if (status === 'FAILED') {
        updateData.failedReason = notes;
      } else if (status === 'DELIVERED') {
        // If agent delivers successfully, mark agent availability
        if (order.agentId) {
          await db.user.update({
            where: { id: order.agentId },
            data: { agentStatus: 'AVAILABLE' },
          });
        }
      }

      const updatedOrder = await db.order.update({
        where: { id },
        data: {
          ...updateData,
          trackingHistory: {
            create: {
              status: status as OrderStatus,
              notes: notes || `Order status updated to ${status}.`,
              actorId: req.user.id,
            },
          },
        },
        include: { customer: true, agent: true },
      });

      // Trigger notifications
      await NotificationService.notifyStatusChange(updatedOrder, notes);

      res.status(200).json(updatedOrder);
    } catch (error) {
      console.error('Update Status Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * Reschedule a failed delivery
   */
  static async rescheduleOrder(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized.' });
        return;
      }

      const id = req.params.id as string;
      const { rescheduledDate } = req.body;

      if (typeof rescheduledDate !== "string" || !(Date.parse(rescheduledDate) > Date.now())) {
        res.status(400).json({ error: 'A future delivery date is required.' });
        return;
      }

      const order = await db.order.findUnique({
        where: { id },
        include: { customer: true, agent: true },
      });

      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      // Customer must own the order or role must be admin
      if (req.user.role === 'CUSTOMER' && order.customerId !== req.user.id) {
        res.status(403).json({ error: 'Access denied: Cannot reschedule this order.' });
        return;
      }

      if (order.status !== 'FAILED') {
        res.status(400).json({ error: 'Only orders with FAILED status can be rescheduled.' });
        return;
      }

      // When rescheduling, revert status to PENDING and clear previous agent to open it for reassignment.
      const previousAgentId = order.agentId;

      const updatedOrder = await db.order.update({
        where: { id },
        data: {
          status: 'PENDING',
          agentId: null,
          rescheduledDate: new Date(rescheduledDate),
          failedReason: null, // Clear failed reason for next attempt
        },
        include: { customer: true, agent: true },
      });

      // Reset previous agent status to AVAILABLE if they were BUSY and have no other orders
      if (previousAgentId) {
        const activeOrdersCount = await db.order.count({
          where: {
            agentId: previousAgentId,
            status: { in: ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'] },
          },
        });
        if (activeOrdersCount < 3) {
          await db.user.update({
            where: { id: previousAgentId },
            data: { agentStatus: 'AVAILABLE' },
          });
        }
      }

      // Write tracking log
      await db.orderTracking.create({
        data: {
          orderId: order.id,
          status: 'PENDING',
          notes: `Order rescheduled by customer for ${new Date(rescheduledDate).toLocaleString()}. Re-queued for assignment.`,
          actorId: req.user.id,
        },
      });

      // Send status change notifications
      await NotificationService.notifyStatusChange(updatedOrder, 'Rescheduled. Waiting for agent assignment.');

      // Trigger auto-assignment for the rescheduled order
      try {
        await AssignmentService.autoAssignOrder(order.id);
      } catch (assignError) {
        console.error(`Auto-assignment failed for rescheduled order ${order.trackingNumber}:`, assignError);
      }

      const finalOrder = await db.order.findUnique({
        where: { id: order.id },
        include: {
          customer: { select: { name: true, email: true } },
          agent: { select: { name: true, email: true } },
          pickupZone: true,
          dropZone: true,
        },
      });

      res.status(200).json(finalOrder);
    } catch (error) {
      console.error('Reschedule Order Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * Admin-only: Manually assign an agent to an order
   */
  static async manuallyAssignAgent(req: AuthRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { agentId } = req.body;

      if (!agentId) {
        res.status(400).json({ error: 'Agent ID is required.' });
        return;
      }

      const order = await db.order.findUnique({
        where: { id },
      });

      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      const agent = await db.user.findFirst({
        where: { id: agentId, role: 'AGENT' },
      });

      if (!agent) {
        res.status(404).json({ error: 'Agent not found.' });
        return;
      }

      const previousAgentId = order.agentId;

      // Update Order
      const updatedOrder = await db.order.update({
        where: { id },
        data: {
          agentId: agent.id,
          status: 'ASSIGNED',
        },
        include: { customer: true, agent: true },
      });

      // Write tracking log
      await db.orderTracking.create({
        data: {
          orderId: order.id,
          status: 'ASSIGNED',
          notes: `Manually assigned to agent ${agent.name} by admin.`,
          actorId: req.user!.id,
        },
      });

      // Notify
      await NotificationService.notifyStatusChange(updatedOrder);

      // Clean up previous agent status if needed
      if (previousAgentId) {
        const activeOrdersCount = await db.order.count({
          where: {
            agentId: previousAgentId,
            status: { in: ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'] },
          },
        });
        if (activeOrdersCount < 3) {
          await db.user.update({
            where: { id: previousAgentId },
            data: { agentStatus: 'AVAILABLE' },
          });
        }
      }

      res.status(200).json(updatedOrder);
    } catch (error) {
      console.error('Manual Assignment Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * Admin-only: Force trigger auto-assignment logic
   */
  static async triggerAutoAssign(req: AuthRequest, res: Response) {
    try {
      const id = req.params.id as string;

      const order = await db.order.findUnique({ where: { id } });
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      if (order.status !== 'PENDING') {
        res.status(400).json({ error: 'Can only auto-assign orders in PENDING status.' });
        return;
      }

      const assignedOrder = await AssignmentService.autoAssignOrder(order.id);

      if (!assignedOrder) {
        res.status(400).json({ error: 'No available delivery agents found for assignment at this time.' });
        return;
      }

      res.status(200).json(assignedOrder);
    } catch (error) {
      console.error('Trigger Auto Assign Error:', error);
      res.status(500).json({ error: 'Internal server error.' });
    }
  }

  /**
   * Developer utility: Fetch simulated SMS messages for frontend display
   */
  static async getSimulatedSMS(req: AuthRequest, res: Response) {
    try {
      const smsList = await db.simulatedSMS.findMany({
        orderBy: { sentAt: 'desc' },
        take: 30, // Limit to last 30
      });
      res.status(200).json(smsList);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch simulated SMS logs.' });
    }
  }
}
