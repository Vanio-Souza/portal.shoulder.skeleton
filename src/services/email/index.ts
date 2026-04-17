import { transporter } from "./transporter";
import { SentMessageInfo } from "nodemailer";

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
): Promise<SentMessageInfo> {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  };
  return transporter.sendMail(mailOptions);
}
