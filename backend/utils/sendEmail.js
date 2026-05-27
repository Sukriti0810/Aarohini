const nodemailer = require("nodemailer");

const sendEmail = async (to, otp) => {
  try {
    // ✅ Check recipient
    if (!to) {
      console.error("❌ No recipient email provided");
      return;
    }

    // ✅ Check env variables
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error("❌ Email credentials missing in .env");
      return;
    }

    // ✅ Create transporter (Aarohini Mail)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // Aarohini email here
        pass: process.env.EMAIL_PASS, // App password
      },
    });

    // ✅ Verify connection (important for debugging)
    await transporter.verify();
    console.log("✅ Email server ready");

    // ✅ Send OTP mail
    const info = await transporter.sendMail({
      from: `"Aarohini Delivery Team 🚚" <${process.env.EMAIL_USER}>`, // 👈 UPDATED NAME
      to: to,
      subject: "📦 Your Aarohini Delivery OTP",
      html: `
        <div style="font-family: Arial, sans-serif; text-align:center; padding:20px;">
          <h2>🚚 Aarohini Delivery Verification</h2>
          <p>Your One-Time Password (OTP) is:</p>
          <h1 style="color:#4CAF50; letter-spacing:2px;">${otp}</h1>
          <p>This OTP is valid for <b>5 minutes</b>.</p>
          <hr/>
          <p style="font-size:12px; color:gray;">
            If you didn’t request this, please ignore this email.
          </p>
        </div>
      `,
    });

    console.log("📧 OTP sent successfully to:", to);
    console.log("📨 Message ID:", info.messageId);

  } catch (err) {
    console.error("❌ Email sending failed:");
    console.error(err.message);
  }
};

module.exports = sendEmail;