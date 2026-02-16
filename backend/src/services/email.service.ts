import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { config } from "../config"; // Assuming config exists, based on previous file reads
import { AppError } from "../utils/appError";
import { getVerificationEmailTemplate, getWelcomeEmailTemplate, getInvitationEmailTemplate } from "./email.templates";

// ... existing code ...


// Initialize SES Client
const sesClient = new SESClient({
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
    const params = {
        Destination: {
            ToAddresses: [to],
        },
        Message: {
            Body: {
                Html: {
                    Charset: "UTF-8",
                    Data: html,
                },
            },
            Subject: {
                Charset: "UTF-8",
                Data: subject,
            },
        },
        Source: process.env.FROM_EMAIL || "no-reply@quixhr.com",
    };

    try {
        const command = new SendEmailCommand(params);
        const response = await sesClient.send(command);
        console.log(`Email sent to ${to}: ${response.MessageId}`);
        return response;
    } catch (error) {
        console.error("Error sending email:", error);
        // Determine if we should throw or just log based on criticality
        // For verification, it's critical, so we might want to throw
        throw new AppError("Failed to send email", 500);
    }
};

export const sendVerificationEmail = async (email: string, otp: string) => {
    // const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${token}`; // No longer used
    const html = getVerificationEmailTemplate(otp);
    await sendEmail(email, "Verify your email address", html);
};

export const sendWelcomeEmail = async (email: string, name: string) => {
    const loginLink = `${process.env.FRONTEND_URL}/login`;
    const html = getWelcomeEmailTemplate(name, loginLink);
    await sendEmail(email, "Welcome to QuixHR", html);
};

export const sendInvitationEmail = async (email: string, token: string) => {
    const inviteLink = `${process.env.FRONTEND_URL}/register/invite?token=${token}`;
    const html = getInvitationEmailTemplate(inviteLink);
    await sendEmail(email, "You've been invited to join QuixHR", html);
};
