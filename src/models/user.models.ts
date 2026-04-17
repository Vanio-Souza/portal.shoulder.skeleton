import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "..", "..", ".env") });

// Interface TypeScript que descreve os campos e métodos disponíveis em um documento de usuário
export interface userDocument extends Document {
  document?: string;
  name?: string;
  email: string;
  language: string;
  password?: string;
  typePerfil: number;
  checkTwoSteps: number;
  twoFA: string;
  disabled: number;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
  criptografe(password: string): Promise<boolean>;
  generateAuthToken(): string;
  generate2FA(): string;
  compare2FA(twoFA: string): Promise<boolean>;
  generate2FAToken(): string;
}

// Schema Mongoose que define a estrutura da coleção de usuários no banco de dados
const UserSchema: Schema = new Schema(
  {
    document: { type: String, required: false },
    name:     { type: String, required: false },
    email:    { type: String, required: true },
    language: { type: String, required: true },
    password: { type: String, required: true, select: false },
    typePerfil:     { type: Number, required: true },
    checkTwoSteps:  { type: Number, required: true },
    twoFA:    { type: String, required: false, select: false },
    disabled: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Método de instância: compara a senha fornecida pelo usuário com o hash armazenado no banco
UserSchema.methods.comparePassword = async function (
  password: string,
): Promise<boolean> {
  // Utiliza bcrypt.compare para verificar se a senha em texto plano corresponde ao hash
};

// Método de instância: criptografa uma senha utilizando bcrypt com 10 rounds de salt
UserSchema.methods.criptografe = async function (
  password: string,
): Promise<string> {
  // Gera e retorna o hash bcrypt da senha fornecida
};

// Método de instância: gera um token JWT de autenticação com validade de 24 horas
UserSchema.methods.generateAuthToken = function (): string {
  // Assina o token com o _id do usuário e a chave secreta JWT_SECRET definida em .env
  // Retorna o token gerado com expiração de 24h
};

// Método de instância: gera um código aleatório de 8 caracteres para autenticação de dois fatores
// O código inclui obrigatoriamente letras maiúsculas, minúsculas, números e caracteres especiais
UserSchema.methods.generate2FA = function (): string {
  // Monta um array com ao menos um caractere de cada categoria (maiúsculas, minúsculas, números, especiais)
  // Completa com caracteres aleatórios do conjunto combinado até atingir 8 caracteres
  // Embaralha o array (Fisher-Yates shuffle) e retorna a string resultante
};

// Método de instância: gera um token JWT temporário para o fluxo de 2FA com validade de 10 minutos
UserSchema.methods.generate2FAToken = function (): string {
  // Assina o token com o _id do usuário e a chave secreta JWT_SECRET
  // Retorna o token gerado com expiração de 10min (usado para validar o código 2FA)
};

// Método de instância: compara o código 2FA fornecido com o hash armazenado no banco
UserSchema.methods.compare2FA = async function (
  twoFA: string,
): Promise<boolean> {
  // Utiliza bcrypt.compare para verificar se o código em texto plano corresponde ao hash
};

// Hook pre-save: intercepta o salvamento do documento antes de persistir no banco
// Se o campo `password` foi modificado, criptografa com bcrypt (10 rounds)
// Se o campo `twoFA` foi modificado, criptografa com bcrypt (12 rounds)
UserSchema.pre("save", async function (next) {
  // Verifica se o campo `password` foi marcado como modificado
  //   - Se sim, valida se é string e aplica bcrypt.hash com 10 rounds
  //   - Se não for string, encerra com erro descritivo
  // Verifica se o campo `twoFA` foi marcado como modificado
  //   - Se sim, valida se é string e aplica bcrypt.hash com 12 rounds
  //   - Se não for string, encerra com erro descritivo
  // Chama next() para prosseguir com o salvamento
});

const UserModel = mongoose.model<userDocument>("User", UserSchema);

export default UserModel;
