import mongoose, { Schema, Document } from "mongoose";

// Interface TypeScript que descreve os campos de uma categoria de documentos do portal
export interface docsPortalSupplier extends Document {
  titule: string;
  icon: string;
  text: string;
  language: string;
  disabled: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Schema Mongoose que define a estrutura da coleção de categorias de documentos
// O campo `titule` possui restrição de unicidade global
// O campo `isPublic` controla a visibilidade pública ou restrita da categoria
const DocsPortalSchema: Schema = new Schema(
  {
    titule:   { type: String, required: true, unique: true },
    icon:     { type: String, required: false },
    text:     { type: String, required: true },
    language: { type: String, required: true },
    isPublic: { type: Boolean, required: true },
    disabled: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

const DocsModel = mongoose.model<docsPortalSupplier>("Docs", DocsPortalSchema);

export default DocsModel;
