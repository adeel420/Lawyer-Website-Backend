import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

transporter.verify((error) => {
  if (error) {
    console.error('EMAIL TRANSPORTER ERROR:', error.message);
    console.error('Check EMAIL_USER, EMAIL_PASS, and Gmail app password');
  } else {
    console.log('Email transporter is ready');
  }
});

const fromName = process.env.FIRM_NAME || 'Imran Law Associates';
const fromAddr = process.env.EMAIL_USER || 'adeelimran468@gmail.com';

const emailHead = `
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      body { margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; }
      .email-wrapper { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
      .email-header { background: #1e3a5f; padding: 30px 40px; text-align: center; }
      .email-header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; }
      .email-header .gold-line { width: 60px; height: 4px; background: #c9a03d; margin: 12px auto 0; border-radius: 2px; }
      .email-body { padding: 35px 40px; }
      .email-body h2 { color: #1e3a5f; font-size: 20px; margin: 0 0 15px; }
      .email-body p { color: #444; font-size: 15px; line-height: 1.7; margin: 0 0 12px; }
      .info-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
      .info-table td { padding: 12px 15px; border-bottom: 1px solid #eee; font-size: 14px; }
      .info-table td:first-child { font-weight: 600; color: #1e3a5f; width: 140px; }
      .info-table td:last-child { color: #555; }
      .highlight-box { background: #fef8e8; border-left: 4px solid #c9a03d; padding: 18px 20px; border-radius: 8px; margin: 20px 0; }
      .highlight-box p { color: #1e3a5f; margin: 0; font-size: 14px; }
      .email-footer { padding: 25px 40px; background: #f8f9fa; text-align: center; border-top: 1px solid #eee; }
      .email-footer p { color: #666; font-size: 13px; margin: 0 0 5px; }
      .email-footer .firm-name-footer { color: #1e3a5f; font-weight: 700; font-size: 15px; }
      .email-footer .gold { color: #c9a03d; font-weight: 600; }
      .btn { display: inline-block; background: #c9a03d; color: #1e3a5f; padding: 10px 25px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 14px; margin-top: 12px; }
    </style>
  </head>
`;

export const sendConsultationNotification = async (consultation) => {
  const { fullName, email, phone, category, subcategory, preferredDate, caseDetails } = consultation;

  if (!fromAddr || !process.env.EMAIL_PASS) {
    console.error('Email not configured: EMAIL_USER or EMAIL_PASS missing');
    return;
  }

  const mailOptions = {
    from: { name: fromName, address: fromAddr },
    to: process.env.NOTIFICATION_EMAIL,
    subject: `New Consultation Request - ${fullName}`,
    html: `<!DOCTYPE html>
<html lang="en">${emailHead}
<body>
  <div class="email-wrapper">
    <div class="email-header">
      <h1>${process.env.FIRM_NAME}</h1>
      <div class="gold-line"></div>
    </div>
    <div class="email-body">
      <h2>New Consultation Request</h2>
      <table class="info-table">
        <tr><td>Full Name</td><td>${fullName}</td></tr>
        <tr><td>Email</td><td>${email}</td></tr>
        <tr><td>Phone</td><td>${phone}</td></tr>
        <tr><td>Category</td><td>${category}</td></tr>
        <tr><td>Subcategory</td><td>${subcategory}</td></tr>
        <tr><td>Preferred Date</td><td>${preferredDate}</td></tr>
        <tr><td>Case Details</td><td>${caseDetails || 'N/A'}</td></tr>
      </table>
      <div class="highlight-box">
        <p>Client email: <strong>${email}</strong> &middot; Phone: <strong>${phone}</strong></p>
      </div>
    </div>
    <div class="email-footer">
      <p class="firm-name-footer">${process.env.FIRM_NAME}</p>
      <p>${process.env.FIRM_ADDRESS}</p>
      <p>Phone: <span class="gold">${process.env.LAWYER_PHONE}</span></p>
    </div>
  </div>
</body></html>`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Admin notification sent:', info.messageId);
  } catch (error) {
    console.error('Admin email failed:', error.message);
    if (error.code === 'EAUTH') console.error('Gmail auth failed - check EMAIL_USER/EMAIL_PASS');
    if (error.code === 'ESOCKET') console.error('SMTP connection failed - check EMAIL_HOST/EMAIL_PORT');
  }
};

export const sendClientAcknowledgement = async (consultation) => {
  const { fullName, email, preferredDate } = consultation;

  if (!fromAddr || !process.env.EMAIL_PASS) {
    console.error('Email not configured: EMAIL_USER or EMAIL_PASS missing');
    return;
  }

  const mailOptions = {
    from: { name: fromName, address: fromAddr },
    to: email,
    subject: 'Consultation Request Received - Imran Law Associates',
    html: `<!DOCTYPE html>
<html lang="en">${emailHead}
<body>
  <div class="email-wrapper">
    <div class="email-header">
      <h1>${process.env.FIRM_NAME}</h1>
      <div class="gold-line"></div>
    </div>
    <div class="email-body">
      <h2>Thank You, ${fullName}!</h2>
      <p>We have received your consultation request for <strong>${preferredDate}</strong>.</p>
      <p>Our legal team will review your case details and contact you within <strong>24 hours</strong>.</p>
      <div class="highlight-box">
        <p>If you need immediate assistance, please call us at <strong>${process.env.LAWYER_PHONE}</strong> or reply directly to this email.</p>
      </div>
      <p style="margin-top:20px;">Best regards,</p>
      <p style="font-weight:700;color:#1e3a5f;margin:0;">${process.env.LAWYER_NAME}</p>
      <p style="color:#666;margin:0;">${process.env.FIRM_NAME}</p>
    </div>
    <div class="email-footer">
      <p class="firm-name-footer">${process.env.FIRM_NAME}</p>
      <p>${process.env.FIRM_ADDRESS}</p>
      <p>Phone: <span class="gold">${process.env.LAWYER_PHONE}</span></p>
    </div>
  </div>
</body></html>`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Client acknowledgement sent:', info.messageId);
  } catch (error) {
    console.error('Client email failed:', error.message);
    if (error.code === 'EAUTH') console.error('Gmail auth failed - check EMAIL_USER/EMAIL_PASS');
    if (error.code === 'ESOCKET') console.error('SMTP connection failed - check EMAIL_HOST/EMAIL_PORT');
  }
};

export default transporter;
