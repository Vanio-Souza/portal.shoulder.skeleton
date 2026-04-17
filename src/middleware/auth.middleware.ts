import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import UserModel, { userDocument } from "../models/user.models";

export interface AuthenticatedRequest extends Request {
  user?: userDocument;
}

const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ message: "Não autorizado: Token ausente ou inválido" });
      return;
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET as string,
      ) as { _id: string };

      const user = await UserModel.findById(decoded._id);

      if (!user) {
        res.status(401).json({ message: "Não autorizado: Usuário não encontrado" });
        return;
      }

      (req as AuthenticatedRequest).user = user;
      next();
    } catch (error) {
      res.status(401).json({ message: "Não autorizado: Token inválido" });
    }
  } catch (error) {
    res.status(401).json({ message: "Não autorizado: Erro na autenticação" });
  }
};

export default authMiddleware;
