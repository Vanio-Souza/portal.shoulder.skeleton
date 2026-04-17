import express, { Router, Request, Response, response } from 'express';
import UserModel from '../models/user.models';
import { body, validationResult } from 'express-validator';
import authMiddleware from '../middleware/auth.middleware';
import {
  myUser,
  userId,
  listUsers,
  updateUser,
  adminUpdateUser,
  updatePassword,
  adminUpdatePassword,
  forgotPassword,
} from '../controllers/user.controller';

const router = Router();

// Aplica o middleware de autenticação JWT em todas as rotas deste arquivo
router.use(authMiddleware);

// GET /portalFornecedor/user/all
// Retorna a lista de todos os usuários (restrito a administradores)
// Handler: listUsers
router.get('/user/all', listUsers);

// GET /portalFornecedor/user/:id
// Retorna os dados de um usuário específico pelo id (restrito a administradores)
// Handler: userId
router.get('/user/:id', userId);

// GET /portalFornecedor/user
// Retorna os dados do próprio usuário autenticado
// Handler: myUser
router.get('/user', myUser);

// PUT /portalFornecedor/user
// Atualiza os dados do próprio usuário autenticado
// Valida: name, email (e-mail válido), language, checkTwoSteps, disabled
// Handler: updateUser
router.put('/user', [
  body('name').trim().notEmpty().withMessage('name inválido'),
  body('email').trim().isEmail().notEmpty().withMessage('email é obrigatória'),
  body('language').trim().notEmpty().withMessage('language inválido'),
  body('checkTwoSteps').notEmpty().withMessage('checkTwoSteps inválido'),
  body('disabled').notEmpty().withMessage('disabled é obrigatória'),
], updateUser);

// PUT /portalFornecedor/user/:id
// Atualiza os dados de outro usuário (restrito a administradores)
// Valida: name, email, language, typePerfil, checkTwoSteps, disabled
// Handler: adminUpdateUser
router.put('/user/:id', [
  body('name').trim().notEmpty().withMessage('name inválido'),
  body('email').trim().isEmail().notEmpty().withMessage('email é obrigatória'),
  body('language').trim().notEmpty().withMessage('language inválido'),
  body('typePerfil').notEmpty().withMessage('typePerfil é obrigatória'),
  body('checkTwoSteps').notEmpty().withMessage('checkTwoSteps inválido'),
  body('disabled').notEmpty().withMessage('disabled é obrigatória'),
], adminUpdateUser);

// PUT /portalFornecedor/userPassword
// Permite que o usuário autenticado altere sua própria senha
// Valida: oldPassword (obrigatório), password (obrigatório)
// Handler: updatePassword
router.put('/userPassword', [
  body('oldPassword').trim().notEmpty().withMessage('oldPassword inválido'),
  body('password').trim().notEmpty().withMessage('password inválido'),
], updatePassword);

// PUT /portalFornecedor/userForgotPassword
// Redefine a senha usando o código 2FA do fluxo "esqueci minha senha"
// Valida: code (obrigatório), password (obrigatório)
// Handler: forgotPassword
router.put('/userForgotPassword', [
  body('code').trim().notEmpty().withMessage('code inválido'),
  body('password').trim().notEmpty().withMessage('password inválido'),
], forgotPassword);

// PUT /portalFornecedor/user/:id/password
// Permite que um administrador redefina a senha de outro usuário
// Valida: admPassword (senha do admin), password (nova senha)
// Handler: adminUpdatePassword
router.put('/user/:id/password', [
  body('admPassword').trim().notEmpty().withMessage('admPassword inválido'),
  body('password').trim().notEmpty().withMessage('password inválido'),
], adminUpdatePassword);

export default router;
