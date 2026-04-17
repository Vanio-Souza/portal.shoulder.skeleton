import { Request, Response } from "express";
import { validationResult } from "express-validator";
import UserModel from "../models/user.models";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export const updateUser = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { name, email, language, checkTwoSteps, disabled } = req.body;
    const updateUser = await UserModel.findOneAndUpdate(
      { _id: req.user?._id },
      { name, email, language, checkTwoSteps, disabled },
      { new: true },
    ).select("-password -twoFA");

    if (!updateUser) {
      res.status(404).json({ message: "Usuario não encontrado" });
      return;
    }
    res.status(200).json(updateUser);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao atualizar usuário", error: err.message });
    return;
  }
};

export const adminUpdateUser = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (user?.typePerfil == 1) {
      const { name, email, language, typePerfil, checkTwoSteps, disabled } = req.body;
      const updateUser = await UserModel.findOneAndUpdate(
        { _id: req.params.id },
        { name, email, language, typePerfil, checkTwoSteps, disabled },
        { new: true },
      ).select("-password -twoFA");

      if (!updateUser) {
        res.status(404).json({ message: "Usuario não encontrado" });
        return;
      }
      res.status(200).json(updateUser);
      return;
    }
    res.status(401).json({ message: "Usuário não autorizado para atualização" });
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao atualizar usuário", error: err.message });
    return;
  }
};

export const updatePassword = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { oldPassword, password } = req.body;
    const user = await UserModel.findById(req.user?._id).select("+password");
    if (!user || !(await user.comparePassword(oldPassword))) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    user.password = password;
    await user.save();
    res.status(200).json({ message: "Senha atualizada com sucesso" });
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao atualizar senha", error: err.message });
    return;
  }
};

export const forgotPassword = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { code, password } = req.body;
    const user = await UserModel.findById(req.user?._id).select("+twoFA");
    if (!user || !(await user.compare2FA(code))) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    user.password = password;
    await user.save();
    res.status(200).json({ message: "Senha redefinida com sucesso" });
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao redefinir senha", error: err.message });
    return;
  }
};

export const adminUpdatePassword = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { admPassword, password } = req.body;
    const user = await UserModel.findById(req.user?._id).select("+password");
    if (!user || user.typePerfil != 1 || !(await user.comparePassword(admPassword))) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    const userUpdate = await UserModel.findById(req.params.id);
    if (!userUpdate) {
      res.status(404).json({ message: "Usuario não encontrado" });
      return;
    }
    userUpdate.password = password;
    await userUpdate.save();
    res.status(200).json({ message: "Senha atualizada com sucesso" });
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao atualizar senha", error: err.message });
    return;
  }
};

export const listUsers = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user || user.typePerfil != 1) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    const listUsers = await UserModel.find().select("-password -twoFA");
    res.status(200).json(listUsers);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao consultar usuários", error: err.message });
    return;
  }
};

export const userId = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id);
    if (!user || user.typePerfil != 1) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    const listUser = await UserModel.findById(req.params.id).select("-password -twoFA");
    if (!listUser) {
      res.status(404).json({ message: "Usuario não encontrado" });
      return;
    }
    res.status(200).json(listUser);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao consultar usuário", error: err.message });
    return;
  }
};

export const myUser = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const user = await UserModel.findById(req.user?._id).select("-password -twoFA");
    if (!user) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    res.status(200).json(user);
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao consultar usuário", error: err.message });
    return;
  }
};
