const nodemailer = require("nodemailer");
const logger = require("../utils/logger");

let transporter;

// Create SMTP Transporter
const initTransporter = async () => {
  if (transporter) return transporter;

  const hasSMTPConfig =
    process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS;

  if (hasSMTPConfig) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    logger.info("Nodemailer SMTP Transporter initialized successfully.");
  } else {
    // Generate test SMTP service from ethereal.email for development
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      logger.info(`Initialized Ethereal Test Email Transporter. Login: ${testAccount.user}`);
    } catch (error) {
      logger.warn(`Failed to create Ethereal SMTP account. Falling back to Console Logger: ${error.message}`);
      transporter = {
        sendMail: async (options) => {
          logger.info(`[CONSOLE EMAIL] To: ${options.to} | Subject: ${options.subject}\nBody:\n${options.text || options.html}`);
          return { messageId: "console-mock-id", previewUrl: "console-preview" };
        },
      };
    }
  }

  return transporter;
};

// Send general email
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const client = await initTransporter();
    const mailOptions = {
      from: process.env.FROM_EMAIL || '"TaskFlow Pro" <noreply@taskflowpro.com>',
      to,
      subject,
      text,
      html,
    };

    const info = await client.sendMail(mailOptions);
    logger.info(`Email sent successfully: ${info.messageId}`);
    
    // Log Ethereal preview link if applicable
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      logger.info(`Email Preview URL: ${previewUrl}`);
    }
    
    return info;
  } catch (error) {
    logger.error(`Error sending email: ${error.message}`);
    throw error;
  }
};

// Specific Templates
const sendVerificationEmail = async (email, name, token) => {
  const verifyUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/verify-email?token=${token}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; text-align: center;">Welcome to TaskFlow Pro!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verifyUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Verify Email Address</a>
      </div>
      <p>This verification link is valid for 24 hours.</p>
      <p>If you did not create an account, you can safely ignore this email.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">&copy; ${new Date().getFullYear()} TaskFlow Pro. All rights reserved.</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: "Verify Your Email Address - TaskFlow Pro",
    html,
    text: `Hi ${name},\n\nPlease verify your email by opening the following link:\n${verifyUrl}`,
  });
};

const sendResetPasswordEmail = async (email, name, token) => {
  const resetUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/reset-password?token=${token}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; text-align: center;">Reset Your Password</h2>
      <p>Hi ${name},</p>
      <p>You requested to reset your password. Please click the button below to choose a new password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Reset Password</a>
      </div>
      <p>This link is valid for 1 hour.</p>
      <p>If you did not request a password reset, you can safely ignore this email.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">&copy; ${new Date().getFullYear()} TaskFlow Pro. All rights reserved.</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: "Reset Your Password - TaskFlow Pro",
    html,
    text: `Hi ${name},\n\nPlease reset your password by opening the following link:\n${resetUrl}`,
  });
};

const sendProjectInvitationEmail = async (email, inviterName, projectName) => {
  const registerUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/register?email=${encodeURIComponent(email)}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; text-align: center;">Project Invitation</h2>
      <p>Hi,</p>
      <p><strong>${inviterName}</strong> has invited you to join their project <strong>${projectName}</strong> on TaskFlow Pro.</p>
      <p>If you don't have an account yet, click the link below to get started:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${registerUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Join Project</a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">&copy; ${new Date().getFullYear()} TaskFlow Pro. All rights reserved.</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: `Invitation to join project ${projectName} - TaskFlow Pro`,
    html,
    text: `Hi,\n\nYou have been invited to join the project "${projectName}" on TaskFlow Pro by ${inviterName}. Register at:\n${registerUrl}`,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendResetPasswordEmail,
  sendProjectInvitationEmail,
};
