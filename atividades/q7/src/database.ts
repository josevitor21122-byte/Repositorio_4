import Database from "better-sqlite3"

const banco = new Database("escola.db")

banco.exec(`
    CREATE TABLE IF NOT EXISTS alunos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        matricula TEXT NOT NULL,
        email TEXT NOT NULL,
        curso TEXT NOT NULL
    )
`)
const quantidade = banco
    .prepare("SELECT COUNT(*) AS total FROM alunos")
    .get() as { total: number };

if (quantidade.total === 0) {
    const inserir = banco.prepare(`
        INSERT INTO alunos (nome, matricula, email, curso)
        VALUES (?, ?, ?, ?)`)

    inserir.run("João Silva", "2026001", "joao@email.com", "Informática")
    inserir.run("Maria Santos", "2026002", "maria@email.com", "Administração");
    inserir.run("Pedro Souza", "2026003", "pedro@email.com", "Informática")
    inserir.run("Ana Oliveira", "2026004", "ana@email.com", "Edificações")
    inserir.run("Lucas Costa", "2026005", "lucas@email.com", "Agropecuária");
}
export default banco