import express, { Router, Request, Response, response } from 'express';
import UserModel from '../models/user.models';
import { body, validationResult } from 'express-validator';
import authMiddleware from '../middleware/auth.middleware';
import { getFiles, getFileName, downloadFile, saveFiles } from '../controllers/files.controller';

const router = Router();

// Aplica o middleware de autenticação JWT em todas as rotas deste arquivo
router.use(authMiddleware);

// GET /portalFornecedor/files/download/:id/:linkPath
// Força o download de um arquivo PDF da categoria pelo caminho relativo
// Handler: downloadFile
router.get('/files/download/:id/:linkPath', downloadFile);

// GET /portalFornecedor/files/download/:id/:linkPath/:name
// Força o download de um arquivo PDF dentro de uma subpasta da categoria
// Handler: downloadFile
router.get('/files/download/:id/:linkPath/:name', downloadFile);

// GET /portalFornecedor/files/:id/:linkPath
// Serve um arquivo PDF para visualização inline no navegador
// Handler: getFileName
router.get('/files/:id/:linkPath', getFileName);

// GET /portalFornecedor/files/:id/:linkPath/:name
// Serve um arquivo PDF dentro de uma subpasta para visualização inline
// Handler: getFileName
router.get('/files/:id/:linkPath/:name', getFileName);

// GET /portalFornecedor/files/:id
// Lista todos os arquivos PDF de uma categoria (incluindo subpastas) com metadados e URLs
// Handler: getFiles
router.get('/files/:id', getFiles);

// POST /portalFornecedor/files/:id
// Recebe um PDF em Base64 e o salva no diretório da categoria ou subcategoria correspondente
// Valida: pdfBase64 (obrigatório), nameFile (obrigatório)
// Handler: saveFiles
router.post('/files/:id', [
  body('pdfBase64').trim().notEmpty().withMessage('pdfBase64 inválido'),
  body('nameFile').trim().notEmpty().withMessage('nameFile inválido'),
], saveFiles);

export default router;
