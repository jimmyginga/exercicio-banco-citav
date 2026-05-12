// Estado inicial (template). Operações devem devolver cópias novas, não mutar este objeto diretamente.
const banco = {
  contas: {},
  historico: [],
};

/**
 * Clona o estado do banco para operações “imutáveis”: o chamador nunca altera o objeto antigo.
 * `{ ...banco.contas }` é cópia rasa do mapa (novo objeto de contas); cada conta que mudamos
 * é substituída por um objeto novo, para não partilhar referência com o estado anterior.
 */
function copiaBanco(banco) {
  return {
    contas: { ...banco.contas },
    historico: [...banco.historico],
  };
}

/** `in` verifica se `numeroConta` existe como chave em `contas` (índice do mapa de contas). */
const contaExiste = (banco, numeroConta) => numeroConta in banco.contas;

/**
 * Regista uma conta nova com saldo 0. Em caso de erro devolve sempre `{ banco, erro }`:
 * mesmo sem alterações, `banco` é uma cópia (`copiaBanco`) para o padrão de API ser uniforme
 * (quem chama pode sempre fazer `estado = resultado.banco` sem misturar referências).
 */
function criarConta(banco, numeroConta, proprietario) {
  if (contaExiste(banco, numeroConta)) {
    return { banco: copiaBanco(banco), erro: "Ja existe a conta no banco" };
  }

  const novo = copiaBanco(banco);
  // Nova entrada no mapa: objeto próprio desta conta (proprietário + saldo inicial).
  novo.contas[numeroConta] = { proprietario, saldo: 0 };

  return {
    banco: novo,
    erro: null,
  };
}

/**
 * Percorre as chaves de `banco.contas` e monta um array de objetos “planos” só para leitura
 * (número da conta explícito no resultado, útil para `console.log` e listagens).
 */
function listarContas(banco) {
  const lista = [];

  for (const numeroConta in banco.contas) {
    const contasDoBanco = banco.contas[numeroConta];
    lista.push({
      numeroConta,
      proprietario: contasDoBanco.proprietario,
      saldo: contasDoBanco.saldo,
    });
  }

  return lista;
}

/**
 * Credita `valor` na conta. Validações negativas devolvem cópia do banco sem mudança de dados,
 * mas com `erro` preenchido — assim o fluxo imutável mantém-se igual ao de `criarConta`.
 * No sucesso, substitui só essa conta no clone: `...contaDoBanco` copia campos (ex.: futuro
 * `historico` por conta) e `saldo` passa a ser o valor atualizado.
 */
const depositar = (banco, numeroConta, valor) => {
  if (valor <= 0) {
    return {
      banco: copiaBanco(banco),
      erro: "Valor insuficiente",
    };
  }

  const contaExistente = contaExiste(banco, numeroConta);
  if (!contaExistente) {
    return {
      banco: copiaBanco(banco),
      erro: "Conta inexistente",
    };
  }

  const contaDoBanco = banco.contas[numeroConta];
  const novo = copiaBanco(banco);
  novo.contas[numeroConta] = {
    ...contaDoBanco,
    saldo: contaDoBanco.saldo + valor,
  };

  return { banco: novo, erro: null };
};

// --- Teste: usa sempre o `banco` devolvido por cada operação (estado imutável) ---

let estado = copiaBanco(banco);

let resultado = criarConta(estado, "122", "Ze");
estado = resultado.banco;
console.log("Conta 122 (Ze):", listarContas(estado));

resultado = criarConta(estado, "122", "Outra pessoa");
console.log("Tentar criar 122 outra vez:", resultado.erro ?? "OK");

resultado = depositar(estado, "122", 300);
estado = resultado.banco;
console.log("Depósito 122:", listarContas(estado));

console.log("\n--- Todas as contas ---");
console.log(listarContas(estado));

// O modelo inicial `banco` continua vazio (não foi mutado):
console.log("\nModelo original (intacto):", listarContas(banco));
