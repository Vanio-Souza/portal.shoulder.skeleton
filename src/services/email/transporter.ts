import * as nodemailer from 'nodemailer';

// Configura o transportador SMTP usando variáveis de ambiente
// Provedor: Gmail (smtp.gmail.com, porta 587, STARTTLS)
export const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});
