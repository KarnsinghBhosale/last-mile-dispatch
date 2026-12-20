import db from './db.js';
import { NotificationService } from './notification.js';

// Haversine formula to calculate distance in km
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

export class AssignmentService {
  /**
   * Automatically assigns the best available agent to an order
   */
  static async autoAssignOrder(orderId: string) {
    // 1. Fetch Order details
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        customer: true,
        pickupZone: true,
      },
    });

    if (!order) {
      throw new Error(`Order ${orderId} not found.`);
    }

    if (order.status !== 'PENDING') {
      throw new Error(`Order ${order.trackingNumber} is not in PENDING state.`);
    }

    // Determine pickup coordinates (simulate pickup center coordinates if not specified)
    // We can assume zone center coordinates or default mock coordinates. Let's use mock pickup coordinates:
    // Let's assume order pickup pincode determines a lat/lng. For testing, we can use the order's own simulated coords
    // or just assume a base center. Let's default to (19.076, 72.877) if empty.
    const pickupLat = 19.076;
    const pickupLng = 72.877;

    // 2. Find available agents in the pickup zone
    let agents = await db.user.findMany({
      where: {
        role: 'AGENT',
        agentStatus: 'AVAILABLE',
        currentZoneId: order.pickupZoneId,
      },
      include: {
        ordersAssigned: {
          where: {
            status: {
              in: ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'],
            },
          },
        },
      },
    });

    // 3. If no agents in the pickup zone, search in adjacent/all zones
    if (agents.length === 0) {
      console.log(`AssignmentService: No agents in zone ${order.pickupZone.name}. Expanding search to all zones.`);
      agents = await db.user.findMany({
        where: {
          role: 'AGENT',
          agentStatus: 'AVAILABLE',
        },
        include: {
          ordersAssigned: {
            where: {
              status: {
                in: ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'],
              },
            },
          },
        },
      });
    }

    if (agents.length === 0) {
      console.log(`AssignmentService: No available agents found anywhere for order ${order.trackingNumber}.`);
      return null;
    }

    // 4. Score and select the best agent
    // Score agent based on distance (if coords exist) and current active workload (least loaded)
    let selectedAgent = agents[0];
    let minScore = Infinity;

    for (const agent of agents) {
      let distance = 0;
      if (agent.latitude !== null && agent.longitude !== null) {
        distance = calculateDistance(pickupLat, pickupLng, agent.latitude, agent.longitude);
      } else {
        // Fallback distance if agent has no coordinates
        distance = 10; 
      }

      const activeOrdersCount = agent.ordersAssigned.length;
      
      // Assignment Score formula: Workload * 5 + Distance
      // Encourages assigning to nearby agents, but prevents overloading one agent
      const score = activeOrdersCount * 5 + distance;

      if (score < minScore) {
        minScore = score;
        selectedAgent = agent;
      }
    }

    // 5. Update Order and assign the agent
    const updatedOrder = await db.order.update({
      where: { id: order.id },
      data: {
        agentId: selectedAgent.id,
        status: 'ASSIGNED',
      },
      include: {
        customer: true,
        agent: true,
      },
    });

    // 6. Add tracking event (Actor is SYSTEM/Admin - represented here by Admin or system id. Let's find an Admin user or use the customer's id as actor since they created it, or system level. To meet constraints, we'll log the Customer as actor, or if there's no actor we'll use a dummy/system actor ID or first admin).
    // Let's locate the first admin or fallback to customer id
    const systemActor = await db.user.findFirst({
      where: { role: 'ADMIN' },
    });
    const actorId = systemActor ? systemActor.id : order.customerId;

    await db.orderTracking.create({
      data: {
        orderId: order.id,
        status: 'ASSIGNED',
        notes: `Automatically assigned to agent ${selectedAgent.name} (Active Orders: ${selectedAgent.ordersAssigned.length})`,
        actorId,
      },
    });

    // 7. Update Agent Status to BUSY if workload reaches a threshold (e.g. 3 active orders, or just keep them available)
    if (selectedAgent.ordersAssigned.length + 1 >= 3) {
      await db.user.update({
        where: { id: selectedAgent.id },
        data: { agentStatus: 'BUSY' },
      });
    }

    // 8. Trigger Notifications
    await NotificationService.notifyStatusChange(updatedOrder);

    console.log(`AssignmentService: Successfully assigned order ${order.trackingNumber} to agent ${selectedAgent.name}`);
    return updatedOrder;
  }
}
