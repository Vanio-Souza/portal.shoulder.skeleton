import mongoose, { Schema, Document, Types } from "mongoose";

// Interface TypeScript que descreve o relacionamento de permissão entre usuário e categoria de documento
export interface UsersDocsPermissions extends Document {
  userId: Types.ObjectId | string;
  docId: Types.ObjectId | string;
  createdAt: Date;
  updatedAt: Date;
}

// Schema Mongoose que define a tabela de permissões entre usuários e documentos privados
// `userId` referencia a coleção User
// `docId` referencia a coleção Docs
// Cada registro representa que um usuário possui acesso a uma categoria de documento privado
const UsersDocsPermissionsSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    docId:  { type: Schema.Types.ObjectId, ref: "Docs", required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

const UsersDocsPermissionsModel = mongoose.model<UsersDocsPermissions>(
  "UsersDocsPermissions",
  UsersDocsPermissionsSchema,
);

export default UsersDocsPermissionsModel;
