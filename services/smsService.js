const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

let client = null;

// Initialize Twilio client only if credentials are available
if (accountSid && authToken && twilioPhoneNumber) {
  client = twilio(accountSid, authToken);
}

/**
 * Send SMS message
 * @param {string} toPhoneNumber - Recipient phone number (with country code e.g., +919876543210)
 * @param {string} message - SMS message content
 * @returns {Promise} SMS send result
 */
const sendSMS = async (toPhoneNumber, message) => {
  try {
    // If Twilio is not configured, just log the message
    if (!client) {
      console.log(`[SMS] To: ${toPhoneNumber}\nMessage: ${message}`);
      return { success: true, message: 'SMS logged (Twilio not configured)' };
    }

    // Ensure phone number starts with +
    const formattedPhone = toPhoneNumber.startsWith('+') ? toPhoneNumber : `+91${toPhoneNumber}`;

    const result = await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: formattedPhone
    });

    console.log(`✅ SMS sent successfully. SID: ${result.sid}`);
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('❌ Failed to send SMS:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send order confirmation SMS
 * @param {string} phoneNumber - Customer phone number
 * @param {string} orderRef - Order reference ID
 * @param {number} totalAmount - Order total amount
 */
const sendOrderConfirmationSMS = async (phoneNumber, orderRef, totalAmount) => {
  const message = `Hi! Your order #${orderRef} has been confirmed. Total: ₹${totalAmount}. We'll deliver within 2 hours. Track: vikas-karyana.com/track/${orderRef}`;
  return sendSMS(phoneNumber, message);
};

/**
 * Send order status update SMS
 * @param {string} phoneNumber - Customer phone number
 * @param {string} orderRef - Order reference ID
 * @param {string} newStatus - New order status
 */
const sendOrderStatusSMS = async (phoneNumber, orderRef, newStatus) => {
  let message = '';

  switch (newStatus) {
    case 'confirmed':
      message = `Order #${orderRef} confirmed! Your items will be delivered soon. ✅`;
      break;
    case 'out_for_delivery':
      message = `Good news! Order #${orderRef} is out for delivery. Our agent will arrive shortly. 🚚`;
      break;
    case 'delivered':
      message = `Order #${orderRef} delivered! Thank you for shopping with Vikas Karyana Store. 📦 Please share feedback!`;
      break;
    case 'cancelled':
      message = `Order #${orderRef} has been cancelled. If you have questions, contact us.`;
      break;
    default:
      message = `Order #${orderRef} status: ${newStatus}`;
  }

  return sendSMS(phoneNumber, message);
};

/**
 * Send feedback request SMS
 * @param {string} phoneNumber - Customer phone number
 * @param {string} orderRef - Order reference ID
 */
const sendFeedbackRequestSMS = async (phoneNumber, orderRef) => {
  const message = `Thank you for your order #${orderRef}! We'd love your feedback. Please rate us: vikas-karyana.com/feedback/${orderRef}`;
  return sendSMS(phoneNumber, message);
};

module.exports = {
  sendSMS,
  sendOrderConfirmationSMS,
  sendOrderStatusSMS,
  sendFeedbackRequestSMS
};
