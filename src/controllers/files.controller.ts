import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import path from "path";
import getLocalIpAddress from "../services/ipLocal/ip.local";
import * as fs from "fs/promises";
import UserModel from "../models/user.models";
import DocsModel from "../models/docs.models";
import SubDocsModel from "../models/subDocs.models";
import { validationResult } from "express-validator";
import { Stats } from "fs";

const machineUrl = getLocalIpAddress();

async function findPdfsRecursive(
  currentDir: string,
  relativePath: string = "",
): Promise<{ name: string; linkPath: string }[]> {
  let pdfs: { name: string; linkPath: string }[] = [];
  const contents = await fs.readdir(currentDir);

  for (const item of contents) {
    const fullPath = path.join(currentDir, item);
    const itemRelativePath = path.join(relativePath, item);

    let stats: Stats;
    try {
      stats = await fs.stat(fullPath);
    } catch (e) {
      continue;
    }

    if (stats.isDirectory()) {
      const subPdfs = await findPdfsRecursive(fullPath, itemRelativePath);
      pdfs = pdfs.concat(subPdfs);
    } else if (stats.isFile() && item.toLowerCase().endsWith(".pdf")) {
      pdfs.push({ name: item, linkPath: itemRelativePath });
    }
  }
  return pdfs;
}

export const getFiles = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const category = await DocsModel.findById(req.params.id);
    if (!category) {
      res.status(404).json({ message: "Categoria Não encontrada" });
      return;
    }
    const type = category.isPublic ? "publics" : "private";
    const pdfsRoot = path.join(__dirname, "..", "documents", type, req.params.id);
    const baseUrl = process.env.BASE_URL || machineUrl;

    const pdfFiles = await findPdfsRecursive(pdfsRoot);

    const documentUrls = await Promise.all(
      pdfFiles.map(async (file) => {
        const fullFilePath = path.join(pdfsRoot, file.linkPath);
        const stats = await fs.stat(fullFilePath);
        return {
          name: file.name,
          subPath: file.linkPath,
          size: `${(stats.size / 1024 / 1024).toFixed(2)} MB`,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime,
          Link: `${baseUrl}/portalFornecedor/files/${req.params.id}/${file.linkPath.replace("\\", "/")}`,
          Download: `${baseUrl}/portalFornecedor/files/download/${req.params.id}/${file.linkPath.replace("\\", "/")}`,
        };
      }),
    );

    res.status(200).json({
      message: "Lista de documentos gerada com sucesso (Incluindo subpastas).",
      documents: documentUrls,
    });
  } catch (err: any) {
    res.status(500).json({
      message: "Erro ao listar os Documentos ou diretório não encontrado.",
      error: err.message,
    });
  }
};

export const getFileName = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const dir = req.params.id;
  const link = req.params.linkPath;
  const name = req.params.name;

  try {
    const category = await DocsModel.findById(req.params.id);
    if (!category) {
      res.status(404).json({ message: "Categoria Não encontrada" });
      return;
    }
    const type = category.isPublic ? "publics" : "private";
    let filePath = path.join(__dirname, "..", "documents", type, dir, link);
    if (name !== undefined) {
      filePath = path.join(__dirname, "..", "documents", type, dir, link, name);
    }

    await fs.stat(filePath);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${(name ?? link).replace(/\//g, "-")}"`,
    );
    res.sendFile(filePath, (err: Error | undefined) => {
      if (err && !res.headersSent) {
        res.status(500).send("Erro no servidor ao enviar o arquivo.");
      }
    });
  } catch (err: any) {
    if (err.code === "ENOENT") {
      res.status(404).json({ message: "Arquivo não encontrado no caminho especificado." });
      return;
    }
    res.status(500).json({ message: "Erro interno ao processar a requisição de arquivo.", error: err.message });
  }
};

export const downloadFile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const dir = req.params.id;
    const link = req.params.linkPath;
    const name = req.params.name;

    const category = await DocsModel.findById(req.params.id);
    if (!category) {
      res.status(404).json({ message: "Categoria Não encontrada" });
      return;
    }
    const type = category.isPublic ? "publics" : "private";
    let filePath = path.join(__dirname, "..", "documents", type, dir, link);
    if (name !== undefined) {
      filePath = path.join(__dirname, "..", "documents", type, dir, link, name);
    }

    res.download(filePath, (err) => {
      if (err) {
        res.status(404).json({ message: "Arquivo não encontrado." });
      }
    });
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao gerar o link dos documentos", error: err.message });
  }
};

export const saveFiles = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { pdfBase64, nameFile } = req.body;
    let categoriaPrincipal = true;
    let category = await DocsModel.findById(req.params.id);
    let subCategory;

    if (!category) {
      subCategory = await SubDocsModel.findById(req.params.id);
      if (!subCategory) {
        res.status(404).json({ message: "Categoria Não encontrada" });
        return;
      }
      categoriaPrincipal = false;
      category = await DocsModel.findById(subCategory.docId);
    }

    const type = category?.isPublic ? "publics" : "private";

    let pdfString = pdfBase64;
    if (pdfString.includes(",")) {
      pdfString = pdfString.split(",")[1];
    }

    let pdfBuffer: Buffer;
    try {
      pdfBuffer = Buffer.from(pdfString, "base64");
    } catch (error) {
      res.status(400).json({ erro: "String Base64 inválida ou malformada." });
      return;
    }

    let nomeSeguro = path.basename(nameFile);
    if (!nomeSeguro.toLowerCase().endsWith(".pdf")) {
      nomeSeguro += ".pdf";
    }

    const linkPath = categoriaPrincipal
      ? `${category?._id}`
      : `${subCategory?.docId}/${subCategory?._id}`;

    const filePath = path.join(__dirname, "..", "documents", type, linkPath, nomeSeguro);
    await fs.writeFile(filePath, pdfBuffer);

    res.status(201).json({ mensagem: "PDF salvo com sucesso!", caminho_salvo: filePath });
  } catch (error) {
    res.status(500).json({ erro: "Erro interno do servidor", detalhe: (error as Error).message });
  }
};
