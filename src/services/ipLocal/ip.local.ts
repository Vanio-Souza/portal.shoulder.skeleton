import * as os from 'os';

// Obtém o endereço IPv4 local da máquina (exclui loopback e IPv6)
// Usado para exibir a URL de acesso local ao iniciar o servidor
export default function getLocalIpAddress(): string | undefined {
  // Itera pelas interfaces de rede do sistema operacional
  // Retorna o primeiro endereço IPv4 não interno encontrado, com a porta 3000
}

const localIp = getLocalIpAddress();
console.log(`IP local da máquina: ${localIp}`);
