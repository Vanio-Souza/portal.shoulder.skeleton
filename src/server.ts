import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import authRouters from './routes/auth.routes';
import authUsers from './routes/users.routes';
import documents from './routes/documents.routes';
import files from './routes/files.routes';
import filesInvestidorRouters from './routes/relacao-investidor/files.routes';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger';

const app = express();
const port = process.env.PORT || 3000;
const limit = '50mb';

// Configuração do body-parser com limite de tamanho para suporte a uploads em Base64
app.use(express.json({ limit: limit }));
app.use(express.urlencoded({ extended: true, limit: limit }));

// Middlewares globais: CORS e parse do corpo da requisição como JSON
app.use(cors());
app.use(express.json());

// Disponibiliza a documentação Swagger na rota /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Montagem dos roteadores sob o prefixo /portalFornecedor
app.use('/portalFornecedor', authRouters);
app.use('/portalFornecedor', authUsers);
app.use('/portalFornecedor', documents);
app.use('/portalFornecedor', files);

// Rota raiz de verificação de status da API
app.get('/', (req: Request, res: Response) => {
  // Retorna mensagem indicando que a API está em execução
  res.send({ message: 'API do Portal em execução' });
});

// Conexão com o banco de dados MongoDB via Mongoose
// A URL de conexão é lida de variável de ambiente (removida por segurança)
mongoose
  .connect(process.env.MONGO_URI as string)
  .then(() => console.log('MongoDB conectado'))
  .catch((err) => console.error('Erro ao conectar ao MongoDB:', err));

// Inicialização do servidor na porta configurada
app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});
