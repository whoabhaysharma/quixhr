
export const getVerificationEmailTemplate = (verificationLink: string, companyName: string = 'QuixHR') => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify your email address</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { font-size: 24px; font-weight: bold; color: #4F46E5; text-decoration: none; }
    .content { background-color: #f9fafb; padding: 30px; border-radius: 8px; }
    .button { display: inline-block; background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; font-weight: 500; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #6b7280; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <a href="#" class="logo">${companyName}</a>
    </div>
    <div class="content">
      <h2>Verify your email address</h2>
      <p>Thanks for getting started with ${companyName}! We want to make sure it's really you. Please click the button below to verify your email address.</p>
      
      <div style="text-align: center;">
        <a href="${verificationLink}" class="button">Verify Email</a>
      </div>
      
      <p>If you didn't request this verification, you can safely ignore this email.</p>
      <p>This link will expire in 24 hours.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `;
};

export const getWelcomeEmailTemplate = (name: string, loginLink: string, companyName: string = 'QuixHR') => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Welcome to ${companyName}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { font-size: 24px; font-weight: bold; color: #4F46E5; text-decoration: none; }
    .content { background-color: #f9fafb; padding: 30px; border-radius: 8px; }
    .button { display: inline-block; background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; font-weight: 500; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #6b7280; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <a href="#" class="logo">${companyName}</a>
    </div>
    <div class="content">
      <h2>Welcome, ${name}!</h2>
      <p>We're excited to have you on board. Your email has been successfully verified, and your account is ready to use.</p>
      
      <div style="text-align: center;">
        <a href="${loginLink}" class="button">Login to Dashboard</a>
      </div>
      
      <p>If you have any questions, feel free to reply to this email.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `;
};
