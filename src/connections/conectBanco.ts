import * as dotenv from "dotenv";
dotenv.config();
import * as sql from "mssql";


// 1. Configuração da Conexão
const sqlConfig: sql.config = {
  user: process.env.SQL_USER?.toString() as string,
  password: process.env.SQL_PASSWORD?.toString() as string,
  database: process.env.SQL_DATABASE?.toString() as string,
  server: process.env.SQL_SERVER?.toString() as string,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  options: {
    encrypt: false, // Use true se estiver no Azure
    trustServerCertificate: true, // Essencial para evitar erros de certificado SSL em redes locais/empresariais
  },
};

// 2. A Função que executa a Query execQuery
export const execQuery = async (queryString: string): Promise<any[]> => {
  // 1. Declaramos a variável do pool aqui fora, inicialmente indefinida
  let pool: sql.ConnectionPool | undefined;

  try {
    // 2. Criamos a conexão e atribuímos à variável
    pool = await sql.connect(sqlConfig);

    const result = await pool.request().query(queryString);
    return result.recordset;
  } catch (error) {
    console.error("Erro ao executar query no SQL Server:", error);
    return []
  } finally {
    // 3. Verificamos se o pool foi criado com sucesso e, se sim, o fechamos
    if (pool) {
      await pool.close();
    }
  }
};
