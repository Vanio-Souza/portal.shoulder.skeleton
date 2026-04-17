import mongoose, { Schema, Document, Types } from "mongoose";

// Interface TypeScript que descreve os campos de uma subcategoria de documentos
export interface subDocsPortalSupplier extends Document {
  docId: Types.ObjectId | string;
  titule: string;
  icon: string;
  text: string;
  disabled: number;
  createdAt: Date;
  updatedAt: Date;
}

// Schema Mongoose que define a estrutura da coleção de subcategorias de documentos
// O campo `docId` referencia a categoria pai (coleção Docs)
// O índice composto (docId + titule) garante unicidade do título dentro de cada categoria pai
const SubDocsPortalSupplierSchema: Schema = new Schema(
  {
    docId:  { type: Schema.Types.ObjectId, ref: "Docs", required: true },
    titule: { type: String, required: true },
    icon:   { type: String, required: false },
    text:   { type: String, required: true },
    disabled: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Índice composto: garante que o título seja único por categoria pai (não globalmente)
SubDocsPortalSupplierSchema.index({ docId: 1, titule: 1 }, { unique: true });

const SubDocsModel = mongoose.model<subDocsPortalSupplier>(
  "SubDocsModel",
  SubDocsPortalSupplierSchema,
);

export default SubDocsModel;
