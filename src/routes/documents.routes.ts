import express, { Router, Request, Response, response } from 'express';
import UserModel from '../models/user.models';
import { body, validationResult } from 'express-validator';
import authMiddleware from '../middleware/auth.middleware';
import {
  getDocuments,
  getDocumentsId,
  createDocument,
  createSubDocument,
  updateDocument,
  updateSubDocument,
  linkDocument,
  DeleteLinkDocument,
} from '../controllers/documents.controller';

const router = Router();

// Aplica o middleware de autenticação JWT em todas as rotas deste arquivo
router.use(authMiddleware);

// GET /portalFornecedor/document
// Retorna todas as categorias de documentos acessíveis ao usuário autenticado
// Handler: getDocuments
router.get('/document', getDocuments);

// GET /portalFornecedor/document/:id
// Retorna uma categoria específica de documentos com suas subcategorias
// Handler: getDocumentsId
router.get('/document/:id', getDocumentsId);

// POST /portalFornecedor/document
// Cria uma nova categoria de documentos (restrito a administradores)
// Valida: titule, icon, text, language, disabled, isPublic
// Handler: createDocument
router.post('/document', [
  body('titule').trim().notEmpty().withMessage('titule inválido'),
  body('icon').trim().notEmpty().withMessage('icon é obrigatória'),
  body('text').trim().notEmpty().withMessage('text inválido'),
  body('language').trim().notEmpty().withMessage('language é obrigatória'),
  body('disabled').notEmpty().withMessage('disabled inválido'),
  body('isPublic').notEmpty().withMessage('isPublic é obrigatória'),
], createDocument);

// POST /portalFornecedor/subDocument
// Cria uma nova subcategoria vinculada a uma categoria pai (restrito a administradores)
// Valida: docId, titule, icon, text, disabled
// Handler: createSubDocument
router.post('/subDocument', [
  body('docId').trim().notEmpty().withMessage('docId inválido'),
  body('titule').trim().notEmpty().withMessage('titule inválido'),
  body('icon').trim().notEmpty().withMessage('icon é obrigatória'),
  body('text').trim().notEmpty().withMessage('text inválido'),
  body('disabled').notEmpty().withMessage('disabled inválido'),
], createSubDocument);

// PUT /portalFornecedor/document/:id
// Atualiza os dados de uma categoria existente (restrito a administradores)
// Valida: titule, icon, text, disabled, isPublic
// Handler: updateDocument
router.put('/document/:id', [
  body('titule').trim().notEmpty().withMessage('titule inválido'),
  body('icon').trim().notEmpty().withMessage('icon é obrigatória'),
  body('text').trim().notEmpty().withMessage('text inválido'),
  body('disabled').notEmpty().withMessage('disabled inválido'),
  body('isPublic').notEmpty().withMessage('isPublic é obrigatória'),
], updateDocument);

// PUT /portalFornecedor/subDocument/:id
// Atualiza os dados de uma subcategoria existente (restrito a administradores)
// Valida: docId, titule, icon, text, disabled
// Handler: updateSubDocument
router.put('/subDocument/:id', [
  body('docId').trim().notEmpty().withMessage('docId inválido'),
  body('titule').trim().notEmpty().withMessage('titule inválido'),
  body('icon').trim().notEmpty().withMessage('icon é obrigatória'),
  body('text').trim().notEmpty().withMessage('text inválido'),
  body('disabled').notEmpty().withMessage('disabled inválido'),
], updateSubDocument);

// PUT /portalFornecedor/linkDocument
// Vincula um usuário a uma categoria de documento privado (restrito a administradores)
// Valida: userId, docId
// Handler: linkDocument
router.put('/linkDocument', [
  body('userId').trim().notEmpty().withMessage('userId inválido'),
  body('docId').trim().notEmpty().withMessage('docId inválido'),
], linkDocument);

// DELETE /portalFornecedor/linkDocument
// Remove o vínculo de acesso de um usuário a uma categoria de documento privado (restrito a administradores)
// Valida: userId, docId
// Handler: DeleteLinkDocument
router.delete('/linkDocument', [
  body('userId').trim().notEmpty().withMessage('userId inválido'),
  body('docId').trim().notEmpty().withMessage('docId inválido'),
], DeleteLinkDocument);

export default router;
