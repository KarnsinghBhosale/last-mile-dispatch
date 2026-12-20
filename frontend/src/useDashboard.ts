import { useEffect, useState } from 'react';
import { api } from './utils/api';
import type { CurrentUser, RateCard, Zone, Shipment, Agent, Quote, Detail } from './types';

export type Dashboard = ReturnType<typeof useDashboard>;

export function useDashboard() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'));
  const [loading, setLoading] = useState(true);

  // Authentication Forms
  const [isLogin, setIsLogin] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState<'CUSTOMER' | 'AGENT'>('CUSTOMER');
  const [authError, setAuthError] = useState('');

  // Main UI Tabs (depends on role)
  // Customer: 'calc' | 'orders' | 'tracking'
  // Agent: 'assigned' | 'profile'
  // Admin: 'dispatch' | 'zones' | 'rates' | 'agents'
  const [activeTab, setActiveTab] = useState<string>('orders');

  // Shared Data States
  const [zones, setZones] = useState<Zone[]>([]);
  const [orders, setOrders] = useState<Shipment[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);

  // Customer: Rate Calculator & Order placing
  const [calcLength, setCalcLength] = useState('20');
  const [calcWidth, setCalcWidth] = useState('20');
  const [calcHeight, setCalcHeight] = useState('10');
  const [calcActualWeight, setCalcActualWeight] = useState('1.5');
  const [calcOrderType, setCalcOrderType] = useState<'B2B' | 'B2C'>('B2C');
  const [calcPaymentType, setCalcPaymentType] = useState<'PREPAID' | 'COD'>('PREPAID');
  const [calcPickupPincode, setCalcPickupPincode] = useState('400001');
  const [calcDropPincode, setCalcDropPincode] = useState('560001');
  const [calcResult, setCalcResult] = useState<Quote | null>(null);
  const [calcError, setCalcError] = useState('');

  // Customer Order Form extra info
  const [orderPickupAddress, setOrderPickupAddress] = useState('');
  const [orderDropAddress, setOrderDropAddress] = useState('');

  useEffect(() => {
    setCalcResult(null);
  }, [
    calcLength,
    calcWidth,
    calcHeight,
    calcActualWeight,
    calcOrderType,
    calcPaymentType,
    calcPickupPincode,
    calcDropPincode,
  ]);

  // Selected Order for Live Tracking
  const [trackingOrder, setTrackingOrder] = useState<Detail | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSuccess, setRescheduleSuccess] = useState('');

  // Admin Manage Zone Form
  const [newZoneName, setNewZoneName] = useState('');
  const [newZonePincodes, setNewZonePincodes] = useState('');
  const [zoneError, setZoneError] = useState('');
  const [zoneSuccess, setZoneSuccess] = useState('');

  // Admin Rate Card Form
  const [rateB2C, setRateB2C] = useState<RateCard | null>(null);
  const [rateB2B, setRateB2B] = useState<RateCard | null>(null);
  const [rateSuccess, setRateSuccess] = useState('');

  // Admin Dispatch board controls
  const [adminSelectedAgent, setAdminSelectedAgent] = useState<Record<string, string>>({});
  const [adminStatusOverride, setAdminStatusOverride] = useState<Record<string, string>>({});
  const [dispatchFilterStatus, setDispatchFilterStatus] = useState('');
  const [dispatchFilterZone, setDispatchFilterZone] = useState('');

  // ----------------------------------------
  // Bootstrapping: Fetch Profile
  // ----------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const profile = await api.getMe();
          setUser(profile);
          // Set initial tab based on role
          if (profile.role === 'ADMIN') setActiveTab('dispatch');
          else if (profile.role === 'AGENT') setActiveTab('assigned');
          else setActiveTab('orders');
        } catch (error) {
          console.error('Failed to fetch profile', error);
          handleLogout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  // Fetch contextual lists on tab/user change
  useEffect(() => {
    if (!user) return;

    const fetchContextData = async () => {
      try {
        if (user.role === 'ADMIN') {
          const [z, r, o, a] = await Promise.all([
            api.getZones(),
            api.getRateCards(),
            api.getOrders(),
            api.getAgents(),
          ]);
          setZones(z);
          setOrders(o);
          setAgents(a);

          // Populate rate form fields
          const b2c = r.find((card: RateCard) => card.orderType === 'B2C');
          const b2b = r.find((card: RateCard) => card.orderType === 'B2B');
          if (b2c) setRateB2C(b2c);
          if (b2b) setRateB2B(b2b);
        } else if (user.role === 'CUSTOMER') {
          const [o, z] = await Promise.all([api.getOrders(), api.getZones()]);
          setOrders(o);
          setZones(z);
        } else if (user.role === 'AGENT') {
          const o = await api.getOrders({ agentId: user.id });
          setOrders(o);
          const z = await api.getZones();
          setZones(z);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      }
    };

    fetchContextData();
  }, [user, activeTab]);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setToken(null);
    setOrders([]);
    setAgents([]);
    setAuthPassword('');
    setUser(null);
    setCalcResult(null);
    setTrackingOrder(null);
  };

  // ----------------------------------------
  // Handler functions
  // ----------------------------------------
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isLogin) {
        const response = await api.login({ email: authEmail, password: authPassword });
        localStorage.setItem('auth_token', response.token);
        setToken(response.token);
        setUser(response.user);
      } else {
        const response = await api.register({
          email: authEmail,
          password: authPassword,
          name: authName,
          role: authRole,
        });
        localStorage.setItem('auth_token', response.token);
        setToken(response.token);
        setUser(response.user);
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Authentication failed');
    }
  };

  // Customer Estimation
  const calculateEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalcError('');
    setCalcResult(null);
    try {
      const breakdown = await api.estimateRate({
        length: parseFloat(calcLength),
        width: parseFloat(calcWidth),
        height: parseFloat(calcHeight),
        actualWeight: parseFloat(calcActualWeight),
        orderType: calcOrderType,
        paymentType: calcPaymentType,
        pickupPincode: calcPickupPincode,
        dropPincode: calcDropPincode,
      });
      setCalcResult(breakdown);
    } catch (error) {
      setCalcError(error instanceof Error ? error.message : 'Estimation failed');
    }
  };

  // Customer Place Order
  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalcError('');
    if (!calcResult) return;

    try {
      await api.createOrder({
        pickupAddress: orderPickupAddress,
        pickupPincode: calcPickupPincode,
        dropAddress: orderDropAddress,
        dropPincode: calcDropPincode,
        length: parseFloat(calcLength),
        width: parseFloat(calcWidth),
        height: parseFloat(calcHeight),
        actualWeight: parseFloat(calcActualWeight),
        orderType: calcOrderType,
        paymentType: calcPaymentType,
      });

      setOrderPickupAddress('');
      setOrderDropAddress('');
      setCalcResult(null);

      // Re-fetch orders list
      const updated = await api.getOrders();
      setOrders(updated);
      setActiveTab('orders');
    } catch (error) {
      setCalcError(error instanceof Error ? error.message : 'Failed to place order');
    }
  };

  // View Tracker detail
  const viewOrderTracker = async (orderId: string) => {
    try {
      const order = await api.getOrderById(orderId);
      setTrackingOrder(order);
      setRescheduleDate('');
      setRescheduleSuccess('');
      setActiveTab('tracking');
    } catch (err) {
      console.error(err);
    }
  };

  // Customer Reschedule failed order
  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleDate || !trackingOrder) return;
    setRescheduleSuccess('');
    try {
      await api.rescheduleOrder(trackingOrder.id, {
        rescheduledDate: new Date(rescheduleDate).toISOString(),
      });
      setRescheduleSuccess('Rescheduled! Order is back in dispatch queue.');

      // Update tracking detail view
      const freshDetail = await api.getOrderById(trackingOrder.id);
      setTrackingOrder(freshDetail);
    } catch (error) {
      setRescheduleSuccess(error instanceof Error ? error.message : 'Rescheduling failed');
    }
  };

  // Delivery Agent update order state
  const handleAgentStatusUpdate = async (orderId: string, status: string, notes: string) => {
    await api.updateOrderStatus(orderId, { status, notes });
    setOrders(await api.getOrders({ agentId: user?.id }));
  };

  // Delivery Agent status toggle
  const toggleAgentAvailability = async (newStatus: 'AVAILABLE' | 'OFFLINE') => {
    try {
      const updated = await api.updateAgentStatus({ agentStatus: newStatus });
      setUser((prev) => (prev ? { ...prev, agentStatus: updated.agentStatus } : null));
    } catch (error) {
      console.error(error);
    }
  };

  // Admin Create Zone
  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    setZoneError('');
    setZoneSuccess('');
    if (!newZoneName.trim()) {
      setZoneError('Zone name is required');
      return;
    }
    try {
      const pincodesArray = newZonePincodes
        .split(',')
        .map((p) => p.trim())
        .filter((p) => p.length > 0);

      await api.createZone({ name: newZoneName, pincodes: pincodesArray });
      setZoneSuccess(`Zone "${newZoneName}" created!`);
      setNewZoneName('');
      setNewZonePincodes('');

      const updated = await api.getZones();
      setZones(updated);
    } catch (error) {
      setZoneError(error instanceof Error ? error.message : 'Failed to create zone');
    }
  };

  // Admin Delete Zone
  const handleDeleteZone = async (id: string) => {
    setZoneError('');
    setZoneSuccess('');
    try {
      await api.deleteZone(id);
      setZoneSuccess('Zone deleted successfully.');
      const updated = await api.getZones();
      setZones(updated);
    } catch (error) {
      setZoneError(error instanceof Error ? error.message : 'Failed to delete zone');
    }
  };

  // Admin Configure Rate Cards
  const handleUpdateRates = async (type: 'B2B' | 'B2C', cardFields: RateCard) => {
    setRateSuccess('');
    try {
      await api.configureRateCard({
        ...cardFields,
        orderType: type,
      });
      setRateSuccess(`Rate Card for ${type} updated!`);
    } catch (error) {
      setRateSuccess(error instanceof Error ? error.message : 'Failed to configure rate cards');
    }
  };

  // Admin Manual Agent Assign
  const handleAssignAgent = async (orderId: string) => {
    const agentId = adminSelectedAgent[orderId];
    if (!agentId) return;

    try {
      await api.manuallyAssignAgent(orderId, agentId);
      const updated = await api.getOrders();
      setOrders(updated);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to assign agent');
    }
  };

  // Admin Trigger Auto Assignment
  const handleTriggerAutoAssign = async (orderId: string) => {
    try {
      await api.triggerAutoAssign(orderId);
      const updated = await api.getOrders();
      setOrders(updated);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to auto-assign');
    }
  };

  // Admin Override Order Status
  const handleStatusOverride = async (orderId: string) => {
    const overrideStatus = adminStatusOverride[orderId];
    if (!overrideStatus) return;

    try {
      await api.updateOrderStatus(orderId, {
        status: overrideStatus,
        notes: `Status overrode to ${overrideStatus} by administrator.`,
      });
      const updated = await api.getOrders();
      setOrders(updated);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to override status');
    }
  };

  return {
    handleLogout,
    user,
    loading,
    activeTab,
    setActiveTab,
    trackingOrder,
    login: {
      handleAuthSubmit,
      isLogin,
      setIsLogin,
      authEmail,
      setAuthEmail,
      authPassword,
      setAuthPassword,
      authName,
      setAuthName,
      authRole,
      setAuthRole,
      authError,
      setAuthError,
    },
    calculator: {
      calculateEstimate,
      submitOrder,
      calcLength,
      setCalcLength,
      calcWidth,
      setCalcWidth,
      calcHeight,
      setCalcHeight,
      calcActualWeight,
      setCalcActualWeight,
      calcOrderType,
      setCalcOrderType,
      calcPaymentType,
      setCalcPaymentType,
      calcPickupPincode,
      setCalcPickupPincode,
      calcDropPincode,
      setCalcDropPincode,
      calcResult,
      calcError,
      orderPickupAddress,
      setOrderPickupAddress,
      orderDropAddress,
      setOrderDropAddress,
    },
    shipments: { viewOrderTracker, setActiveTab, orders },
    tracking: { handleReschedule, trackingOrder, rescheduleDate, setRescheduleDate, rescheduleSuccess },
    assignments: { handleAgentStatusUpdate, toggleAgentAvailability, user, orders },
    profile: { user, zones },
    dispatch: {
      viewOrderTracker,
      handleAssignAgent,
      handleTriggerAutoAssign,
      handleStatusOverride,
      zones,
      orders,
      agents,
      adminSelectedAgent,
      setAdminSelectedAgent,
      adminStatusOverride,
      setAdminStatusOverride,
      dispatchFilterStatus,
      setDispatchFilterStatus,
      dispatchFilterZone,
      setDispatchFilterZone,
    },
    zones: {
      handleCreateZone,
      handleDeleteZone,
      zones,
      newZoneName,
      setNewZoneName,
      newZonePincodes,
      setNewZonePincodes,
      zoneError,
      zoneSuccess,
    },
    rates: { handleUpdateRates, rateB2C, setRateB2C, rateB2B, setRateB2B, rateSuccess },
    agents: { agents },
  };
}
