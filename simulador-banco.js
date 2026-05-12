/**
 * Recolha de requisitos (resumo): perceber o que o "banco" precisa de fazer
 * (abrir conta, movimentar dinheiro, consultar saldo) antes de programar.
 * Aqui simulamos isso em memória, com funções que devolvem um estado novo
 * (sem alterar o anterior) — estilo funcional, com objetos, arrays, rest e spread.
 */

/** Estado do banco: contas indexadas por número; lista de movimentos no histórico. */
const bancoVazio = () => ({
  contas: {},
  historico: [],
});

const contaExiste = (banco, numero) => numero in banco.contas;

/** Abre conta com saldo 0. */
const criarConta = (banco, numero, titular) => {
  if (contaExiste(banco, numero)) {
    return { banco, erro: "Já existe conta com esse número." };
  }
  return {
    banco: {
      ...banco,
      contas: {
        ...banco.contas,
        [numero]: { titular, saldo: 0 },
      },
    },
    erro: null,
  };
};

/** Consulta saldo (não muda o banco). */
const saldo = (banco, numero) =>
  contaExiste(banco, numero) ? banco.contas[numero].saldo : null;

/** Entrada de dinheiro. */
const depositar = (banco, numero, valor) => {
  if (valor <= 0) return { banco, erro: "Valor do depósito tem de ser positivo." };
  if (!contaExiste(banco, numero)) return { banco, erro: "Conta inexistente." };
  const c = banco.contas[numero];
  const mov = { tipo: "deposito", numero, valor, quando: Date.now() };
  return {
    banco: {
      ...banco,
      contas: { ...banco.contas, [numero]: { ...c, saldo: c.saldo + valor } },
      historico: [...banco.historico, mov],
    },
    erro: null,
  };
};

/** Levantamento. */
const levantar = (banco, numero, valor) => {
  if (valor <= 0) return { banco, erro: "Valor do levantamento tem de ser positivo." };
  if (!contaExiste(banco, numero)) return { banco, erro: "Conta inexistente." };
  const c = banco.contas[numero];
  if (c.saldo < valor) return { banco, erro: "Saldo insuficiente." };
  const mov = { tipo: "levantamento", numero, valor, quando: Date.now() };
  return {
    banco: {
      ...banco,
      contas: { ...banco.contas, [numero]: { ...c, saldo: c.saldo - valor } },
      historico: [...banco.historico, mov],
    },
    erro: null,
  };
};

/** Transfere entre duas contas (uma só operação no histórico). */
const transferir = (banco, deNumero, paraNumero, valor) => {
  if (valor <= 0) return { banco, erro: "Valor da transferência tem de ser positivo." };
  if (!contaExiste(banco, deNumero) || !contaExiste(banco, paraNumero)) {
    return { banco, erro: "Uma das contas não existe." };
  }
  if (deNumero === paraNumero) return { banco, erro: "Não pode transferir para a mesma conta." };
  const origem = banco.contas[deNumero];
  if (origem.saldo < valor) return { banco, erro: "Saldo insuficiente na conta de origem." };
  const destino = banco.contas[paraNumero];
  const mov = {
    tipo: "transferencia",
    de: deNumero,
    para: paraNumero,
    valor,
    quando: Date.now(),
  };
  return {
    banco: {
      ...banco,
      contas: {
        ...banco.contas,
        [deNumero]: { ...origem, saldo: origem.saldo - valor },
        [paraNumero]: { ...destino, saldo: destino.saldo + valor },
      },
      historico: [...banco.historico, mov],
    },
    erro: null,
  };
};

/** Lista todas as contas como array (spread das chaves + map). */
const listarContas = (banco) =>
  Object.keys(banco.contas).map((numero) => ({
    numero,
    ...banco.contas[numero],
  }));

/** Acrescenta vários movimentos de uma vez (rest + spread no histórico). */
const registarMovimentos = (banco, ...movimentos) => ({
  ...banco,
  historico: [...banco.historico, ...movimentos],
});

// --- Testes no console ---

let b = bancoVazio();

const passo = (label, fn) => {
  const r = fn();
  if (r.erro) console.log(label, "→ ERRO:", r.erro);
  else {
    console.log(label, "→ OK");
    b = r.banco ?? r;
  }
};

console.log("=== Simulação banco ===\n");

passo("Criar conta 1001 (Ana)", () => criarConta(b, "1001", "Ana"));
passo("Criar conta 1002 (Bruno)", () => criarConta(b, "1002", "Bruno"));
passo("Depositar 500 na 1001", () => depositar(b, "1001", 500));
passo("Depositar 200 na 1002", () => depositar(b, "1002", 200));
passo("Levantar 50 na 1001", () => levantar(b, "1001", 50));
passo("Transferir 100 de 1001 para 1002", () => transferir(b, "1001", "1002", 100));
passo("Tentar transferir 9999 (deve falhar)", () => transferir(b, "1001", "1002", 9999));

console.log("\n--- Contas ---");
console.log(listarContas(b));

console.log("\n--- Saldos ---");
console.log("1001:", saldo(b, "1001"), "| 1002:", saldo(b, "1002"));

console.log("\n--- Último uso de rest/spread: clonar histórico + movimento extra ---");
b = registarMovimentos(b, {
  tipo: "ajuste",
  descricao: "Demonstração registarMovimentos",
  quando: Date.now(),
});
console.log("Movimentos:", b.historico.length, "registos");

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    bancoVazio,
    criarConta,
    saldo,
    depositar,
    levantar,
    transferir,
    listarContas,
    registarMovimentos,
  };
}
