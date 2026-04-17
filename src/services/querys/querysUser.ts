// Queries SQL para consultar o banco de dados externo via API Wevo.
// Os nomes de schema e tabelas internos foram substituídos por placeholders.

export async function queryUserGetSupplier(documento: string) {
  return `SELECT * FROM schema.tabela_clientes_fornecedores
          WHERE campo_cpf_cnpj = '${documento}'
          OR codigo_fornecedor = '${documento}'`;
}

export async function queryUserGetEmployee(documento: string) {
  return `SELECT
            CPF,
            a.EMAIL,
            DATACRIACAO,
            matricula,
            apelido AS RAZAO_SOCIAL,
            nomeCompleto,
            dataNascimento AS CADASTRAMENTO,
            jobTitle
          FROM schema.tabela_usuarios AS a
          INNER JOIN schema.view_funcionarios AS b
            ON a.CPF = b.employeeId
          WHERE CPF = '${documento}'`;
}
