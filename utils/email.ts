import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
}

export function generateNewLeadEmailTemplate(leadName: string, propertyInterest: string, budget: number): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #333; text-align: center;">New Lead Alert!</h2>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Lead Name:</strong> ${leadName}</p>
        <p><strong>Property Interest:</strong> ${propertyInterest}</p>
        <p><strong>Budget:</strong> PKR ${budget.toLocaleString('en-US')}</p>
      </div>
      <p style="color: #666; font-size: 14px;">Please log in to the CRM system to view more details and take action on this lead.</p>
      <div style="text-align: center; margin-top: 20px;">
        <a href="${process.env.NEXTAUTH_URL}/login" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Open CRM</a>
      </div>
    </div>
  `;
}

export function generateLeadAssignmentEmailTemplate(agentName: string, leadName: string, propertyInterest: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #333; text-align: center;">Lead Assignment Notification</h2>
      <p>Hi ${agentName},</p>
      <p>A new lead has been assigned to you:</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Lead Name:</strong> ${leadName}</p>
        <p><strong>Property Interest:</strong> ${propertyInterest}</p>
      </div>
      <p style="color: #666; font-size: 14px;">Please review the lead details and initiate contact as soon as possible.</p>
      <div style="text-align: center; margin-top: 20px;">
        <a href="${process.env.NEXTAUTH_URL}/dashboard" style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Lead</a>
      </div>
    </div>
  `;
}

export function generateFollowUpReminderEmailTemplate(agentName: string, leadName: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #d9534f; text-align: center;">Follow-up Reminder</h2>
      <p>Hi ${agentName},</p>
      <p>You have a pending follow-up for:</p>
      <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Lead Name:</strong> ${leadName}</p>
      </div>
      <p style="color: #666; font-size: 14px;">Please complete the follow-up at your earliest convenience to maintain lead engagement.</p>
      <div style="text-align: center; margin-top: 20px;">
        <a href="${process.env.NEXTAUTH_URL}/dashboard" style="background-color: #d9534f; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Take Action</a>
      </div>
    </div>
  `;
}
