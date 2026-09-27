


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

export const getStatusUpdateTemplate = (userName, eventName, status) => {
  const statusConfig = {
    'Approved': {
      icon: '✅',
      color: '#22c55e',
      badge: '#22c55e',
      badgeText: '#000',
      headline: 'Documents Verified & Approved!',
      message: `Great news! Your registration for <strong>${eventName}</strong> has been reviewed and approved by our admin team. Your participation is now confirmed.`,
      action: 'You will receive your schedule details soon. Stay tuned for further updates.',
    },
    'Reported': {
      icon: '📋',
      color: '#3b82f6',
      badge: '#3b82f6',
      badgeText: '#fff',
      headline: 'Check-In Reported Successfully',
      message: `Your check-in for <strong>${eventName}</strong> has been marked as Reported. Our team has successfully recorded your attendance at the venue.`,
      action: 'Please proceed to the designated event area and await further instructions from the event coordinators.',
    },
    '1st Winner': {
      icon: '🥇',
      color: '#f59e0b',
      badge: '#f59e0b',
      badgeText: '#000',
      headline: 'Congratulations! You Won 1st Place!',
      message: `🏆 Outstanding performance! You have been declared the <strong>1st Place Winner</strong> in <strong>${eventName}</strong>! Your exceptional talent and dedication have earned you this top honour.`,
      action: 'Please report to the prize distribution counter with your registration ID to collect your trophy and prize.',
    },
    '2nd Winner': {
      icon: '🥈',
      color: '#94a3b8',
      badge: '#94a3b8',
      badgeText: '#000',
      headline: 'Congratulations! You Won 2nd Place!',
      message: `🎉 Brilliant performance! You have been declared the <strong>2nd Place Winner</strong> in <strong>${eventName}</strong>! Your skill and effort earned you a well-deserved silver position.`,
      action: 'Please report to the prize distribution counter with your registration ID to collect your medal and prize.',
    },
    '3rd Winner': {
      icon: '🥉',
      color: '#cd7f32',
      badge: '#cd7f32',
      badgeText: '#fff',
      headline: 'Congratulations! You Won 3rd Place!',
      message: `🎊 Well done! You have been declared the <strong>3rd Place Winner</strong> in <strong>${eventName}</strong>! Your hard work and talent have paid off with a bronze finish.`,
      action: 'Please report to the prize distribution counter with your registration ID to collect your medal and prize.',
    },
    'Runner Up': {
      icon: '🏅',
      color: '#a78bfa',
      badge: '#a78bfa',
      badgeText: '#000',
      headline: 'Congratulations! Runner-Up Position!',
      message: `You have been awarded the <strong>Runner-Up</strong> position in <strong>${eventName}</strong>! Your performance was commendable and came incredibly close to the top.`,
      action: 'Please report to the prize distribution counter with your registration ID to collect your recognition award.',
    },
    'Completed': {
      icon: '🎯',
      color: '#10b981',
      badge: '#10b981',
      badgeText: '#fff',
      headline: 'Event Participation Completed',
      message: `Your participation in <strong>${eventName}</strong> has been marked as <strong>Completed</strong>. Thank you for being a part of Arena Blaze Youth Festival!`,
      action: 'We hope you had a great experience. Stay connected for future events and festivals.',
    },
    'Cancelled': {
      icon: '❌',
      color: '#ef4444',
      badge: '#ef4444',
      badgeText: '#fff',
      headline: 'Registration Cancelled',
      message: `We regret to inform you that your registration for <strong>${eventName}</strong> has been <strong>cancelled</strong> by the admin team.`,
      action: 'If you believe this is an error, please contact the event coordination team or reach out through our contact page.',
    },
    'Deleted': {
      icon: '🗑️',
      color: '#6b7280',
      badge: '#6b7280',
      badgeText: '#fff',
      headline: 'Registration Removed',
      message: `Your registration record for <strong>${eventName}</strong> has been removed from the system.`,
      action: 'If you have any questions about this action, please contact our support team.',
    },
    'Pending': {
      icon: '⏳',
      color: '#f59e0b',
      badge: '#f59e0b',
      badgeText: '#000',
      headline: 'Registration Under Review',
      message: `Your registration for <strong>${eventName}</strong> has been placed back under review. Our admin team will process your application shortly.`,
      action: 'Please ensure all submitted documents are valid. You will be notified once a decision is made.',
    },
  };

  const cfg = statusConfig[status] || {
    icon: '📌',
    color: '#DFFF00',
    badge: '#DFFF00',
    badgeText: '#000',
    headline: `Status Updated: ${status}`,
    message: `Your registration for <strong>${eventName}</strong> has been updated to <strong>${status}</strong>.`,
    action: 'Please check your dashboard for more details.',
  };

  return getBaseTemplate(`
  <div style="text-align: center; margin-bottom: 20px;">
    <div style="font-size: 56px; line-height: 1; margin-bottom: 10px;">${cfg.icon}</div>
    <h2 style="color: #ffffff; font-size: 22px; font-weight: 900; text-transform: uppercase; margin: 0; letter-spacing: -0.5px;">${cfg.headline}</h2>
  </div>

  <div style="display: inline-block; background-color: ${cfg.badge}; color: ${cfg.badgeText}; padding: 8px 28px; border-radius: 50px; font-weight: 900; text-transform: uppercase; font-size: 14px; letter-spacing: 2px; margin: 0 auto 25px auto;">
    ${status}
  </div>

  <div style="background: #1a1a1a; border: 1px solid #333; border-left: 4px solid ${cfg.color}; border-radius: 12px; padding: 20px; text-align: left; margin: 20px 0;">
    <p style="margin: 0 0 8px 0; font-size: 11px; color: ${cfg.color}; font-weight: 900; text-transform: uppercase; letter-spacing: 1px;">Event Details</p>
    <p style="margin: 0; font-size: 18px; font-weight: 800; color: #ffffff;">${eventName}</p>
    <p style="margin: 6px 0 0 0; font-size: 12px; color: #888;">Participant: ${userName}</p>
  </div>

  <div style="background: #111; border: 1px solid #222; border-radius: 12px; padding: 20px; text-align: left; margin: 20px 0;">
    <p style="margin: 0; font-size: 14px; color: #d1d5db; line-height: 1.7;">${cfg.message}</p>
  </div>

  <div style="background: ${cfg.color}22; border: 1px solid ${cfg.color}44; border-radius: 10px; padding: 15px; text-align: left; margin: 20px 0;">
    <p style="margin: 0; font-size: 11px; color: ${cfg.color}; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">What's Next</p>
    <p style="margin: 0; font-size: 13px; color: #e5e7eb; line-height: 1.6;">${cfg.action}</p>
  </div>

  <p style="color: #6b7280; font-size: 12px; margin-top: 20px; text-align: center;">Log in to your Arena Blaze dashboard to view full details of your registration.</p>
`);};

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
