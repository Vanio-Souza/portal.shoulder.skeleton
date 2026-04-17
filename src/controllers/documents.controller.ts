import { Request, Response } from "express";
import { validationResult } from "express-validator";
import UserModel from "../models/user.models";
import DocsModel from "../models/docs.models";
import SubDocsModel from "../models/subDocs.models";
import UsersDocsPermissionsModel from "../models/users.docs.permissions.models";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import fs from "fs/promises";
import path from "path";

export const getDocuments = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user) {
      res.status(404).json({ message: "Usuario não encontrado" });
      return;
    }

    const userAccesses = await UsersDocsPermissionsModel.find({ userId: req.user?._id });
    const privateCategoryIds = userAccesses.map((access) => access.docId);

    const matchStage = {
      $match: {
        $or: [
          { isPublic: true, language: user.language },
          { _id: { $in: privateCategoryIds } },
        ],
      },
    };

    const lookupStage = {
      $lookup: {
        from: "subdocsmodels",
        localField: "_id",
        foreignField: "docId",
        as: "subCategories",
      },
    };

    let docsComSubdocs = await DocsModel.aggregate([matchStage, lookupStage]);

    if (user.typePerfil == 1) {
      docsComSubdocs = await DocsModel.aggregate([lookupStage]);
    }
    res.status(200).json(docsComSubdocs);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao consultar documentos", error: err.message });
    return;
  }
};

export const getDocumentsId = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user) {
      res.status(404).json({ message: "Usuario não encontrado" });
      return;
    }

    let userAccesses = await UsersDocsPermissionsModel.find({
      userId: req.user?._id,
      docId: req.params?.docId,
    });

    if (user.typePerfil == 1) {
      userAccesses = await UsersDocsPermissionsModel.find({ docId: req.params?.docId });
    }

    const privateCategoryIds = userAccesses.map((access) => access.docId);

    const matchStage = {
      $match: {
        $or: [
          { isPublic: true, language: user.language },
          { _id: { $in: privateCategoryIds } },
        ],
      },
    };

    const lookupStage = {
      $lookup: {
        from: "subdocsmodels",
        localField: "_id",
        foreignField: "docId",
        as: "subCategories",
      },
    };

    const docsComSubdocs = await DocsModel.aggregate([matchStage, lookupStage]);
    res.status(200).json(docsComSubdocs);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao consultar documento", error: err.message });
    return;
  }
};

export const createDocument = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user || user.typePerfil != 1) {
      res.status(401).json({ message: "Credenciais Invalidas" });
      return;
    }

    const { titule, icon, text, language, disabled, isPublic } = req.body;
    const existingDoc = await DocsModel.findOne({ titule });
    if (existingDoc) {
      res.status(409).json({ message: "Nome da Categoria ja está cadastrado" });
      return;
    }
    const newDocument = new DocsModel({ titule, icon, text, language, disabled, isPublic });
    await newDocument.save();

    const typeDocument = isPublic == "true" ? "publics" : "private";
    const docId = newDocument._id?.toString() ?? "";
    const caminhoDoDiretorio = path.join(__dirname, "..", "documents", typeDocument, docId);
    await fs.mkdir(caminhoDoDiretorio, { recursive: true });

    res.status(200).json(newDocument);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao criar categoria", error: err.message });
    return;
  }
};

export const createSubDocument = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user || user.typePerfil != 1) {
      res.status(401).json({ message: "Credenciais Invalidas" });
      return;
    }

    const { docId, titule, icon, text, disabled } = req.body;
    const existingDoc = await SubDocsModel.find({ titule, docId });
    if (existingDoc.length > 0) {
      res.status(409).json({ message: "Nome da Sub Categoria ja está cadastrado" });
      return;
    }

    const docFather = await DocsModel.findById(docId);
    if (!docFather) {
      res.status(404).json({ message: "Categoria Não Localizada" });
      return;
    }

    const newDocument = new SubDocsModel({ docId, titule, icon, text, disabled });
    await newDocument.save();

    const typeDocument = docFather.isPublic == true ? "publics" : "private";
    const idSub = newDocument._id?.toString() ?? "";
    const caminhoDoDiretorio = path.join(__dirname, "..", "documents", typeDocument, docId, idSub);
    await fs.mkdir(caminhoDoDiretorio, { recursive: true });

    res.status(200).json(newDocument);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao criar sub categoria", error: err.message });
    return;
  }
};

export const updateDocument = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user || user.typePerfil != 1) {
      res.status(401).json({ message: "Credenciais Invalidas" });
      return;
    }

    const { titule, icon, text, disabled, isPublic } = req.body;
    const existingDoc = await DocsModel.findOne({
      $and: [{ _id: { $ne: req.params.id } }, { titule }],
    });
    if (existingDoc) {
      res.status(409).json({ message: "Nome da Categoria ja está cadastrado" });
      return;
    }
    const newDocument = await DocsModel.findOneAndUpdate(
      { _id: req.params.id },
      { titule, icon, text, disabled, isPublic },
      { new: true },
    );

    if (!newDocument) {
      res.status(404).json({ message: "Categoria não encontrada" });
      return;
    }
    res.status(200).json(newDocument);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao atualizar categoria", error: err.message });
    return;
  }
};

export const updateSubDocument = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user || user.typePerfil != 1) {
      res.status(401).json({ message: "Credenciais Invalidas" });
      return;
    }

    const { docId, titule, icon, text, disabled } = req.body;
    const documentFather = await DocsModel.findById(docId);
    if (!documentFather) {
      res.status(404).json({ message: "docId não se refere a uma Categoria Valida" });
      return;
    }
    const existingDoc = await SubDocsModel.findOne({
      $and: [{ _id: { $ne: req.params.id } }, { titule }],
    });
    if (existingDoc) {
      res.status(409).json({ message: "Nome da Sub Categoria ja está cadastrado" });
      return;
    }
    const oldDocumento = await SubDocsModel.findById(req.params.id);
    const newDocument = await SubDocsModel.findOneAndUpdate(
      { _id: req.params.id },
      { docId, titule, icon, text, disabled },
      { new: true },
    );

    if (!newDocument) {
      res.status(404).json({ message: "Sub Categoria não encontrada" });
      return;
    }

    if (oldDocumento?.docId != newDocument?.docId) {
      const typeDocument = documentFather.isPublic == true ? "publics" : "private";
      const newId = newDocument._id?.toString() ?? "";
      const caminhoDoDiretorio = path.join(__dirname, "..", "documents", typeDocument, docId, newId);
      await fs.mkdir(caminhoDoDiretorio, { recursive: true });
    }
    res.status(200).json(newDocument);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao atualizar sub categoria", error: err.message });
    return;
  }
};

export const linkDocument = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user || user.typePerfil != 1) {
      res.status(401).json({ message: "Credenciais Invalidas" });
      return;
    }

    const { userId, docId } = req.body;
    const existingLink = await UsersDocsPermissionsModel.find({ userId, docId });
    if (existingLink.length > 0) {
      res.status(409).json({ message: "Usuário ja autorizado a acessar o documento" });
      return;
    }
    const newLink = new UsersDocsPermissionsModel({ userId, docId });
    await newLink.save();
    res.status(201).json(newLink);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao vincular documento", error: err.message });
    return;
  }
};

export const DeleteLinkDocument = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user || user.typePerfil != 1) {
      res.status(401).json({ message: "Credenciais Invalidas" });
      return;
    }

    const { userId, docId } = req.body;
    const existingLink = await UsersDocsPermissionsModel.findOneAndDelete({ userId, docId });
    if (!existingLink) {
      res.status(409).json({ message: "Vínculo não encontrado para remoção" });
      return;
    }
    res.status(200).json(existingLink);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao desvincular documento", error: err.message });
    return;
  }
};
