import express, { Router, Request, Response, response } from 'express';
import UserModel from '../models/user.models';
import { body, validationResult } from 'express-validator';
import { register, login, login2FA, forgotPasswordToken } from '../controllers/auth.controller';

const router = Router();

/**
 * @swagger
 * /portalFornecedor/auth/Register:
 *  post:
 *      summary: Registra Usuário
 *      tags: [Register]
 *      requestBody:
 *          required: true
 *          content:
 *              application/json:
 *                  schema:
 *                      type: object
 *                      required:
 *                          - document
 *                          - email
 *                          - password
 *                      properties:
 *                          document:
 *                              type: string
 *                              description: O CPF/CNPJ ou Código de Fornecedor.
 *                              example: "00000000000"
 *                          email:
 *                              type: string
 *                              description: Email do usuário.
 *                              example: "usuario@email.com"
 *                          password:
 *                              type: string
 *                              description: Senha Do Usuário.
 *                              example: "Senha123@"
 *      responses:
 *          201:
 *              description: Usuário Cadastrado com Sucesso.
 *              content:
 *                  application/json:
 *                      schema:
 *                          type: object
 *                          properties:
 *                              token:
 *                                  type: string
 *                                  description: Token JWT de autenticação
 *          500:
 *              description: Erro interno do servidor.
 */

// POST /portalFornecedor/auth/Register
// Valida: document (obrigatório), email (obrigatório, formato e-mail), password (obrigatório)
// Handler: register
router.post('/auth/Register', [
  body('document').trim().notEmpty().withMessage('document é obrigatório'),
  body('email').trim().notEmpty().isEmail().withMessage('email é obrigatório'),
  body('password').trim().notEmpty().withMessage('password é obrigatório'),
], register);

// POST /portalFornecedor/auth/login
// Valida: document (obrigatório), password (obrigatório)
// Handler: login
router.post('/auth/login', [
  body('document').trim().notEmpty().withMessage('document inválido'),
  body('password').notEmpty().withMessage('password é obrigatória'),
], login);

// POST /portalFornecedor/auth/twoFA
// Rota protegida pelo authMiddleware (token JWT temporário do fluxo 2FA)
// Valida: twoFa (obrigatório)
// Handler: login2FA
router.post('/auth/twoFA', [
  body('twoFa').trim().notEmpty().withMessage('twoFa inválido'),
], login2FA);

// POST /portalFornecedor/auth/forgotPassWord
// Inicia o fluxo de recuperação de senha enviando código 2FA por e-mail
// Valida: document (obrigatório)
// Handler: forgotPasswordToken
router.post('/auth/forgotPassWord', [
  body('document').trim().notEmpty().withMessage('document inválido'),
], forgotPasswordToken);

export default router;
