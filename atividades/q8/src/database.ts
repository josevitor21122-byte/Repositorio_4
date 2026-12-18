import Database from "better-sqlite3";

const banco = new Database("agenda.db")

banco.exec(`
    CREATE TABLE IF NOT EXISTS contatos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        telefone TEXT NOT NULL,
        email TEXT NOT NULL,
        empresa TEXT NOT NULL
    )
`)
const quantidade = banco
    .prepare("SELECT COUNT(*) AS total FROM contatos")
    .get() as { total: number }

if (quantidade.total === 0) {

    const inserir = banco.prepare(`
        INSERT INTO contatos (nome, telefone, email, empresa)
        VALUES (?, ?, ?, ?)
`)

    inserir.run("João Silva", "79999999999", "joao@email.com", "Google");
    inserir.run("Maria Santos", "79988888888", "maria@email.com", "Microsoft")
    inserir.run("Pedro Souza", "79977777777", "pedro@email.com", "Apple");
    inserir.run("Ana Oliveira", "79966666666", "ana@email.com", "Amazon")
    inserir.run("Lucas Costa", "79955555555", "lucas@email.com", "Samsung")
}

export default banco;
