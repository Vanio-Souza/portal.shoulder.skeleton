import { Request, Response } from "express";
import { validationResult } from "express-validator";
import UserModel from "../models/user.models";
import { sendEmail } from "../services/email";
import { template2FA } from "../services/email/templates/twoFA";
import { templateLoginRealizado } from "../services/email/templates/LoginRelizado";
import { execQuery } from "../connections/conectBanco";
import {
  queryUserGetSupplier,
  queryUserGetEmployee,
} from "../services/querys/querysUser";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export const register = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { document, email, password } = req.body;

    const existingUser = await UserModel.findOne({ document });
    if (existingUser) {
      res.status(409).json({ message: "Usuário ja está cadastrado" });
      return;
    }

    const queryUserFunc = await queryUserGetEmployee(document);
    let userFunc = await execQuery(queryUserFunc);
    let name;
    let language;
    let typePerfil = 0;
    let disabled = 0;
    let checkTwoSteps = 0;

    if (userFunc.length > 0) {
      name = userFunc[0].RAZAO_SOCIAL;
      language = "pt-BR";
      if (userFunc[0].jobTitle.toLowerCase().indexOf("plataformas digitais") !== -1) {
        typePerfil = 1;
      }
    } else {
      const queryUserSupplier = await queryUserGetSupplier(document);
      userFunc = await execQuery(queryUserSupplier);
      if (userFunc.length > 0) {
        name = userFunc[0].RAZAO_SOCIAL;
        language = "pt-BR";
        if (
          userFunc[0].CGC_CPF.replace(/ /g, "") === "" ||
          userFunc[0].CGC_CPF.replace(/ /g, "") === "00000000000000"
        ) {
          language = "en-US";
        }
      } else {
        res.status(404).json({ message: "Usuário não encontrado" });
        return;
      }
    }

    const newUser = new UserModel({
      document,
      name,
      email,
      language,
      password,
      typePerfil,
      checkTwoSteps,
      disabled,
    });
    await newUser.save();
    const token = newUser.generateAuthToken();
    res.status(201).json({ token });
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Ocorreu um erro ao registrar user", err: err.message });
    return;
  }
};

export const login = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { document, password } = req.body;
    const user = await UserModel.findOne({ document }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    if (user.checkTwoSteps == 1) {
      const twoFA = user.generate2FA();
      const twoFAToken = user.generate2FAToken();
      const twoFAEmail = await template2FA(twoFA);
      await sendEmail(user.email, "Código de Acesso - Portal do Fornecedor", twoFAEmail);
      res.status(202).json({
        message: "Autenticação de dois fatores necessária.",
        requires2FA: true,
        twoFAToken,
      });
      return;
    }
    const token = user.generateAuthToken();
    res.status(200).json({ token });
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao logar usuário", error: err.message });
    return;
  }
};

export const login2FA = async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { twoFa } = req.body;
    const user = await UserModel.findById(req.user?._id).select("+twoFA");
    if (!user || !(await user.compare2FA(twoFa))) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    const token = user.generateAuthToken();
    res.status(200).json({ token });
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao logar usuário", error: err.message });
    return;
  }
};

export const forgotPasswordToken = async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  try {
    const { document } = req.body;
    const user = await UserModel.findOne({ document });
    if (!user) {
      res.status(401).json({ message: "Credenciais inválidas" });
      return;
    }
    const twoFA = user.generate2FA();
    const twoFAToken = user.generate2FAToken();
    const twoFAEmail = await template2FA(twoFA);
    await sendEmail(user.email, "Código de Redefinição de Senha - Portal do Fornecedor", twoFAEmail);
    res.status(202).json({ forgotPasswordToken: twoFAToken });
    return;
  } catch (err: any) {
    res.status(500).json({ message: "Erro ao processar recuperação de senha", error: err.message });
    return;
  }
};
