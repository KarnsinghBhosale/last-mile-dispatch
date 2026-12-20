import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { ZoneController } from '../controllers/zoneController.js';
import { RateCardController } from '../controllers/rateCardController.js';
import { OrderController } from '../controllers/orderController.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.js';

const router = Router();

// --- Auth Routes ---
router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);
router.get('/auth/me', authenticateJWT, AuthController.getMe);
router.put('/auth/agent/status', authenticateJWT, authorizeRoles('AGENT'), AuthController.toggleAgentStatus);
router.get('/auth/agents', authenticateJWT, authorizeRoles('ADMIN'), AuthController.getAgents);

// --- Zone Routes ---
router.post('/zones', authenticateJWT, authorizeRoles('ADMIN'), ZoneController.createZone);
router.get('/zones', authenticateJWT, ZoneController.getZones);
router.put('/zones/:id', authenticateJWT, authorizeRoles('ADMIN'), ZoneController.updateZone);
router.delete('/zones/:id', authenticateJWT, authorizeRoles('ADMIN'), ZoneController.deleteZone);

// --- Rate Card Routes ---
router.post('/rate-cards', authenticateJWT, authorizeRoles('ADMIN'), RateCardController.configureRateCard);
router.get('/rate-cards', authenticateJWT, RateCardController.getRateCards);

// --- Order Routes ---
router.post('/orders/estimate', authenticateJWT, OrderController.estimateRate);
router.post('/orders', authenticateJWT, authorizeRoles('ADMIN', 'CUSTOMER'), OrderController.createOrder);
router.get('/orders', authenticateJWT, OrderController.getOrders);
router.get('/orders/:id', authenticateJWT, OrderController.getOrderById);
router.put('/orders/:id/status', authenticateJWT, OrderController.updateOrderStatus);
router.post('/orders/:id/reschedule', authenticateJWT, authorizeRoles('ADMIN', 'CUSTOMER'), OrderController.rescheduleOrder);
router.post('/orders/:id/assign', authenticateJWT, authorizeRoles('ADMIN'), OrderController.manuallyAssignAgent);
router.post('/orders/:id/auto-assign', authenticateJWT, authorizeRoles('ADMIN'), OrderController.triggerAutoAssign);

// --- Dev Mock / SMS Logs ---
router.get('/dev/sms', authenticateJWT, authorizeRoles('ADMIN'), OrderController.getSimulatedSMS);

export default router;
