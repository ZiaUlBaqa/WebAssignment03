/**
 * WhatsApp Integration Utilities
 * Provides click-to-chat functionality for leads
 */

/**
 * Formats phone number for WhatsApp URL
 * Removes special characters and ensures it's in international format
 * @param phoneNumber - Phone number in any format
 * @param countryCode - Country code (default: 92 for Pakistan)
 * @returns Formatted phone number for WhatsApp
 */
export function formatPhoneForWhatsApp(phoneNumber: string, countryCode: string = '92'): string {
  // Remove all non-numeric characters
  const cleaned = phoneNumber.replace(/\D/g, '');

  // If number starts with 0, remove it and add country code
  let formatted = cleaned;
  if (cleaned.startsWith('0')) {
    formatted = countryCode + cleaned.substring(1);
  } else if (!cleaned.startsWith(countryCode)) {
    formatted = countryCode + cleaned;
  }

  return formatted;
}

/**
 * Generate WhatsApp chat URL
 * @param phoneNumber - Phone number (any format)
 * @param message - Optional pre-filled message
 * @returns WhatsApp URL
 */
export function generateWhatsAppURL(phoneNumber: string, message?: string): string {
  const formattedPhone = formatPhoneForWhatsApp(phoneNumber);
  const baseURL = 'https://wa.me';

  if (message) {
    const encodedMessage = encodeURIComponent(message);
    return `${baseURL}/${formattedPhone}?text=${encodedMessage}`;
  }

  return `${baseURL}/${formattedPhone}`;
}

/**
 * Generate default message for WhatsApp based on lead info
 * @param leadName - Name of the lead
 * @param propertyInterest - Type of property interested
 * @returns Pre-filled message
 */
export function generateDefaultWhatsAppMessage(leadName: string, propertyInterest?: string): string {
  let message = `Hi ${leadName}!`;
  if (propertyInterest) {
    message += ` I'm following up regarding your interest in ${propertyInterest}.`;
  }
  message += ' How can I assist you today?';
  return message;
}
