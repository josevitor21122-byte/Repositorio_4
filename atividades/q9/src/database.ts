import Database from "better-sqlite3";

const banco = new Database("empresa.db")

banco.exec(`
    CREATE TABLE IF NOT EXISTS funcionarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        cargo TEXT NOT NULL,
        salario REAL NOT NULL,
        setor TEXT NOT NULL
    )`
)
const quantidade = banco
    .prepare("SELECT COUNT(*) AS total FROM funcionarios")
    .get() as { total: number }

if (quantidade.total === 0) {

    const inserir = banco.prepare(`
        INSERT INTO funcionarios (nome, cargo, salario, setor)
        VALUES (?, ?, ?, ?)`)

    inserir.run("João Silva", "Gerente", 5000, "Administrativo");
    inserir.run("Maria Santos", "Analista", 3500, "Financeiro")
    inserir.run("Pedro Souza", "Desenvolvedor", 4000, "Tecnologia")
    inserir.run("Ana Oliveira", "Secretária", 2500, "Administrativo");
    inserir.run("Lucas Costa", "Contador", 3800, "Financeiro");

}

export default banco;
