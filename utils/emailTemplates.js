
/**
 * Centralized Email Templates for Arena Blaze
 */

const getBaseTemplate = (content) => `
<div style="background-color: #000000; color: #ffffff; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; border: 4px solid #DFFF00; border-radius: 20px;">
  <div style="text-align: center; margin-bottom: 30px;">
     <h1 style="color: #DFFF00; font-size: 32px; font-weight: 900; letter-spacing: -1px; margin: 0; text-transform: uppercase;">Arena Blaze</h1>
     <p style="color: #ffffff; font-size: 12px; font-weight: bold; letter-spacing: 2px; margin-top: 5px; opacity: 0.8;">THE ARENA OF CHAMPIONS</p>
  </div>
  
  <div style="background-color: #1a1a1a; padding: 30px; border-radius: 15px; border: 1px solid #333; text-align: center;">
    ${content}
  </div>
  
  <div style="margin-top: 30px; text-align: center; border-top: 1px solid #333; padding-top: 20px;">
    <p style="color: #666; font-size: 11px; text-transform: uppercase; font-weight: bold;">This is an automated message from Arena Blaze Youth Festival. Please do not reply to this email.</p>
    <p style="color: #DFFF00; font-size: 10px; margin-top: 15px; font-weight: bold;">© ${new Date().getFullYear()} ARENA BLAZE YOUTH FESTIVAL</p>
  </div>
</div>
`;

export const getOTPTemplate = (name, otp) => getBaseTemplate(`
  <h2 style="color: #ffffff; font-size: 20px; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">Verification Code</h2>
  <p style="color: #a0a0a0; font-size: 14px; margin-bottom: 25px;">Hello ${name}, use the code below to complete your registration.</p>
  
  <div style="background-color: #DFFF00; color: #000000; font-size: 48px; font-weight: 900; letter-spacing: 12px; padding: 20px; border-radius: 10px; display: inline-block; margin-bottom: 25px; box-shadow: 0 0 20px rgba(223, 255, 0, 0.3);">
    ${otp}
  </div>
  
  <p style="color: #fbbf24; font-size: 12px; font-weight: bold; text-transform: uppercase;">Code expires in 10 minutes</p>
`);

export const getRegistrationTemplate = (userName, eventName, status, registrationId, participationType) => getBaseTemplate(`
  <h2 style="color: #ffffff; font-size: 20px; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">Registration Confirmed</h2>
  <p style="color: #a0a0a0; font-size: 14px; margin-bottom: 25px;">Hello ${userName}, your registration for the mega event is being processed.</p>
  
  <div style="text-align: left; margin: 20px 0; background: #222; padding: 20px; border-radius: 10px; border-left: 4px solid #DFFF00;">
    <p style="margin: 5px 0; color: #DFFF00; font-size: 12px; font-weight: bold; text-transform: uppercase;">Event Details:</p>
    <p style="margin: 5px 0; font-size: 18px; font-weight: 800; color: #ffffff;">${eventName}</p>
    <div style="margin-top: 15px; display: grid; gap: 10px;">
       <p style="margin: 0; font-size: 14px; color: #ccc;"><strong>Registration ID:</strong> <span style="color: #fff;">${registrationId}</span></p>
       <p style="margin: 0; font-size: 14px; color: #ccc;"><strong>Type:</strong> <span style="color: #fff;">${participationType}</span></p>
       <p style="margin: 0; font-size: 14px; color: #ccc;"><strong>Status:</strong> <span style="color: #DFFF00; font-weight: bold;">${status}</span></p>
    </div>
  </div>
  
  <p style="color: #a0a0a0; font-size: 13px;">A PDF receipt has been attached to this email for your records.</p>
`);

export const getContactTemplate = (name, email, message) => getBaseTemplate(`
  <h2 style="color: #ffffff; font-size: 20px; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">New Inquiry</h2>
  <p style="color: #a0a0a0; font-size: 14px; margin-bottom: 25px;">A new contact form submission has been received.</p>
  
  <div style="text-align: left; margin: 20px 0; background: #222; padding: 20px; border-radius: 10px; border-left: 4px solid #DFFF00;">
    <div style="margin-bottom: 15px;">
      <p style="margin: 0; font-size: 11px; color: #DFFF00; font-weight: bold; text-transform: uppercase;">Sender Info:</p>
      <p style="margin: 5px 0; font-size: 16px; font-weight: bold; color: #fff;">${name}</p>
      <p style="margin: 0; font-size: 14px; color: #aaa;">${email}</p>
    </div>
    
    <div style="background-color: #111; padding: 15px; border-radius: 8px; margin-top: 15px; border: 1px solid #333;">
      <p style="margin: 0; font-size: 12px; color: #DFFF00; font-weight: bold; text-transform: uppercase; margin-bottom: 8px;">Message:</p>
      <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #eee; white-space: pre-wrap;">${message}</p>
    </div>
  </div>
`);

export const getStatusUpdateTemplate = (userName, eventName, status, reason = "") => getBaseTemplate(`
  <h2 style="color: #ffffff; font-size: 20px; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">Registration Update</h2>
  <p style="color: #a0a0a0; font-size: 14px; margin-bottom: 25px;">Hello ${userName}, the status of your registration has been updated.</p>
  
  <div style="text-align: center; margin: 25px 0;">
    <span style="background-color: ${status === 'Approved' ? '#DFFF00' : '#ff4444'}; color: #000; padding: 10px 25px; border-radius: 50px; font-weight: 900; text-transform: uppercase; font-size: 16px; letter-spacing: 1px;">
      ${status}
    </span>
  </div>
  
  <div style="text-align: left; margin: 20px 0; background: #222; padding: 20px; border-radius: 10px; border: 1px solid #333;">
    <p style="margin: 0; font-size: 14px; color: #ccc;"><strong>Event:</strong> <span style="color: #fff;">${eventName}</span></p>
    ${reason ? `<div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #333;">
      <p style="margin: 0; font-size: 12px; color: #DFFF00; font-weight: bold; text-transform: uppercase;">Note from Admin:</p>
      <p style="margin: 8px 0 0 0; font-size: 14px; color: #eee;">${reason}</p>
    </div>` : ''}
  </div>
  
  <p style="color: #a0a0a0; font-size: 13px;">Please check your dashboard for more details.</p>
`);

export const getScheduledTemplate = (userName, eventName, date, reportingTime, performanceTime, venue) => getBaseTemplate(`
  <h2 style="color: #ffffff; font-size: 20px; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">Event Scheduled</h2>
  <p style="color: #a0a0a0; font-size: 14px; margin-bottom: 25px;">Hello ${userName}, your performance for <strong>${eventName}</strong> has been scheduled.</p>
  
  <div style="text-align: left; margin: 20px 0; background: #222; padding: 25px; border-radius: 15px; border-left: 4px solid #DFFF00; border: 1px solid #333;">
    <p style="margin: 0; color: #DFFF00; font-size: 12px; font-weight: bold; text-transform: uppercase; margin-bottom: 15px;">Schedule Details:</p>
    
    <div style="display: grid; gap: 12px;">
      <p style="margin: 0; font-size: 15px; color: #ccc;"><strong>Date:</strong> <span style="color: #fff;">${date}</span></p>
      <p style="margin: 0; font-size: 15px; color: #ccc;"><strong>Venue:</strong> <span style="color: #fff;">${venue}</span></p>
      
      <div style="margin-top: 10px; padding: 15px; background: #111; border-radius: 8px; border: 1px solid #333;">
        <p style="margin: 0 0 8px 0; font-size: 14px; color: #ccc;"><strong>Reporting Time:</strong> <span style="color: #DFFF00; font-weight: 800;">${reportingTime}</span></p>
        <p style="margin: 0; font-size: 14px; color: #ccc;"><strong>Performance Time:</strong> <span style="color: #DFFF00; font-weight: 800;">${performanceTime}</span></p>
      </div>
    </div>
  </div>
  
  <p style="color: #a0a0a0; font-size: 13px; line-height: 1.5;">Please arrive at least 15 minutes before your reporting time. Your official receipt is attached to this email.</p>
`);
export const getPasswordResetTemplate = (name, otp) => getBaseTemplate(`
  <h2 style="color: #ffffff; font-size: 20px; font-weight: 800; text-transform: uppercase; margin-bottom: 10px;">Password Reset Code</h2>
  <p style="color: #a0a0a0; font-size: 14px; margin-bottom: 25px;">Hello ${name}, use the code below to reset your Arena Blaze account password.</p>
  
  <div style="background-color: #DFFF00; color: #000000; font-size: 48px; font-weight: 900; letter-spacing: 12px; padding: 20px; border-radius: 10px; display: inline-block; margin-bottom: 25px; box-shadow: 0 0 20px rgba(223, 255, 0, 0.3);">
    ${otp}
  </div>
  
  <p style="color: #fbbf24; font-size: 12px; font-weight: bold; text-transform: uppercase;">Code expires in 10 minutes</p>
  <p style="color: #a0a0a0; font-size: 12px; margin-top: 20px;">If you didn't request a password reset, please ignore this email.</p>
`);
