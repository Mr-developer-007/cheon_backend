import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    // Note: Template literals aren't strictly needed if it's just the variable
    user: process.env.EMAIL,  
    pass: process.env.EMAILPASS,
  },
});

export const sendOTP = async (email: string, otp: Number) => {
  try {
    const mailOptions = {
      from: `"Cheon"   <${process.env.EMAIL}>`,
      to: email,
      subject: "Verify Your Cheon Account",

      // Plain-text fallback
      text: `Welcome to Cheon! Your account verification OTP is ${otp}. This code is valid for 10 minutes.`,

      html: `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8" />
            <meta
              name="viewport"
              content="width=device-width, initial-scale=1.0"
            />
            <title>Verify Your Cheon Account</title>
          </head>

          <body
            style="
              margin: 0;
              padding: 40px 20px;
              background-color: #f5f5f5;
              font-family: Arial, Helvetica, sans-serif;
            "
          >
            <div
              style="
                max-width: 520px;
                margin: 0 auto;
                background-color: #ffffff;
                border: 1px solid #e5e5e5;
                border-radius: 16px;
                overflow: hidden;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
              "
            >
              <!-- Header -->
              <div
                style="
                  background-color: #111111;
                  padding: 32px;
                  text-align: center;
                "
              >
                <h1
                  style="
                    margin: 0;
                    color: #d4af37;
                    font-size: 30px;
                    letter-spacing: 6px;
                    font-weight: 700;
                  "
                >
                  CHEON
                </h1>

                <p
                  style="
                    margin: 10px 0 0;
                    color: #d1d1d1;
                    font-size: 13px;
                    letter-spacing: 1px;
                  "
                >
                  Tradition Reimagined for Today.
                </p>
              </div>

              <!-- Content -->
              <div style="padding: 36px 32px;">
                <h2
                  style="
                    margin: 0 0 16px;
                    color: #181818;
                    font-size: 24px;
                    text-align: center;
                  "
                >
                  Verify Your Account
                </h2>

                <p
                  style="
                    margin: 0;
                    color: #555555;
                    font-size: 15px;
                    line-height: 24px;
                    text-align: center;
                  "
                >
                  Welcome to Cheon! Use the verification code below to complete
                  your account registration.
                </p>

                <!-- OTP -->
                <div
                  style="
                    margin: 30px 0;
                    padding: 24px 15px;
                    background-color: #faf7ef;
                    border: 1px solid #e7d9a7;
                    border-radius: 12px;
                    text-align: center;
                  "
                >
                  <p
                    style="
                      margin: 0 0 12px;
                      color: #777777;
                      font-size: 12px;
                      font-weight: 600;
                      letter-spacing: 2px;
                      text-transform: uppercase;
                    "
                  >
                    Your verification code
                  </p>

                  <span
                    style="
                      color: #111111;
                      font-family: monospace;
                      font-size: 38px;
                      font-weight: 800;
                      letter-spacing: 10px;
                    "
                  >${otp}</span></div>

                <p
                  style="
                    margin: 0;
                    color: #555555;
                    font-size: 14px;
                    line-height: 22px;
                    text-align: center;
                  "
                >
                  This OTP is valid for
                  <strong style="color: #111111;">10 minutes</strong>.
                  Please do not share this code with anyone.
                </p>

                <p
                  style="
                    margin: 24px 0 0;
                    color: #888888;
                    font-size: 13px;
                    line-height: 20px;
                    text-align: center;
                  "
                >
                  If you did not try to create a Cheon account, you can safely
                  ignore this email.
                </p>
              </div>

              <!-- Footer -->
              <div
                style="
                  padding: 22px 32px;
                  background-color: #111111;
                  text-align: center;
                "
              >
                <p
                  style="
                    margin: 0;
                    color: #aaaaaa;
                    font-size: 12px;
                  "
                >
                  &copy; ${new Date().getFullYear()} Cheon. All rights reserved.
                </p>

                <p
                  style="
                    margin: 8px 0 0;
                    color: #777777;
                    font-size: 11px;
                  "
                >
                  This is an automated email. Please do not reply.
                </p>
              </div>
            </div>
          </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);

    return {
      success: true,
      message: "Account verification OTP sent successfully",
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("Error sending account verification OTP:", error);

    return {
      success: false,
      message: "Failed to send account verification OTP",
    };
  }
};

