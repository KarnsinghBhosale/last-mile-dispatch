import nodemailer from 'nodemailer';
import twilio from 'twilio';
import db from './db.js';

// Check if Twilio is configured
const isTwilioConfigured = (): boolean => {
  return !!(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER
  );
};

export class NotificationService {
  /**
   * Send Email Notification
   */
  static async sendEmail(to: string, subject: string, text: string, html?: string) {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return { success: true, simulated: true };
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      });
      const mailOptions = {
        from: process.env.EMAIL_USER || '"Last-Mile Tracker Dev" <no-reply@lastmile.local>',
        to,
        subject,
        text,
        html: html || text.replace(/\n/g, '<br>'),
      };

      const info = await transporter.sendMail(mailOptions);
      console.log(`NotificationService: Email sent to ${to}. Message ID: ${info.messageId}`);
      
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('NotificationService: Failed to send email:', error);
      return { success: false, error };
    }
  }

  /**
   * Send SMS Notification (Twilio or Simulated fallback)
   */
  static async sendSMS(to: string, message: string) {
    try {
      if (isTwilioConfigured()) {
        const client = twilio(
          process.env.TWILIO_ACCOUNT_SID!,
          process.env.TWILIO_AUTH_TOKEN!
        );
        const response = await client.messages.create({
          body: message,
          from: process.env.TWILIO_PHONE_NUMBER!,
          to,
        });
        console.log(`NotificationService: Real Twilio SMS sent to ${to}. SID: ${response.sid}`);
        return { success: true, sid: response.sid, simulated: false };
      } else {
        // Save to SimulatedSMS collection for UI polling
        const smsRecord = await db.simulatedSMS.create({
          data: {
            recipient: to,
            message,
          },
        });
        console.log(`[SIMULATED SMS to ${to}]: ${message} (Saved ID: ${smsRecord.id})`);
        return { success: true, id: smsRecord.id, simulated: true };
      }
    } catch (error) {
      console.error('NotificationService: Failed to send SMS:', error);
      return { success: false, error };
    }
  }

  /**
   * Helper to trigger status change notifications (both email and SMS)
   */
  static async notifyStatusChange(
    order: { trackingNumber: string; status: string; customer: { email: string; name: string }; agent?: { name: string; email: string } | null },
    additionalNotes?: string
  ) {
    const customerEmail = order.customer.email;
    const trackingNo = order.trackingNumber;
    const status = order.status.replace(/_/g, ' ');
    const notesStr = additionalNotes ? `\nNotes: ${additionalNotes}` : '';

    const subject = `Order ${trackingNo} Update: ${status}`;
    const text = `Hi ${order.customer.name},\n\nYour order with tracking number ${trackingNo} has been updated to: **${status}**.${notesStr}\n\nThank you for choosing Last-Mile Tracker.`;
    
    // Send Email
    await this.sendEmail(customerEmail, subject, text);

    // Mock/Real SMS to Customer (Simulating phone numbers for now, in production we would have a phone field on User)
    const mockPhoneNumber = '+15550199'; // Simulated customer phone
    const smsText = `LastMile Tracker: Order ${trackingNo} is now ${status}.${additionalNotes ? ' Reason: ' + additionalNotes : ''}`;
    await this.sendSMS(mockPhoneNumber, smsText);

    // Notify agent if assigned
    if (order.status === 'ASSIGNED' && order.agent) {
      const agentSubject = `New Order Assigned: ${trackingNo}`;
      const agentText = `Hi ${order.agent.name},\n\nYou have been assigned to deliver order ${trackingNo}. Please proceed to pick up the package.\n\nHappy delivering!`;
      await this.sendEmail(order.agent.email, agentSubject, agentText);
      
      const agentSMS = `LastMile Tracker: New delivery order ${trackingNo} assigned to you. Check your portal.`;
      await this.sendSMS('+15550200', agentSMS); // Simulated agent phone
    }
  }
}
