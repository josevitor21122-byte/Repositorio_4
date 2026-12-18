import Database from "better-sqlite3"

const banco = new Database("biblioteca.db")

banco.exec(`
    CREATE TABLE IF NOT EXISTS livros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        autor TEXT NOT NULL,
        editora TEXT NOT NULL,
        ano INTEGER NOT NULL,
        categoria TEXT NOT NULL
    )
`)

const quantidade = banco
    .prepare("SELECT COUNT(*) AS total FROM livros")
    .get() as { total: number }

if (quantidade.total === 0) {

    const inserir = banco.prepare(`
        INSERT INTO livros (titulo, autor, editora, ano, categoria)
        VALUES (?, ?, ?, ?, ?)`)

    inserir.run("Dom Casmurro", "Machado de Assis", "Principis", 1899, "Romance")
    inserir.run("O Pequeno Príncipe", "Antoine de Saint-Exupéry", "Agir", 1943, "Infantil")
    inserir.run("A Hora da Estrela", "Clarice Lispector", "Rocco", 1977, "Romance");
    inserir.run("O Alienista", "Machado de Assis", "Ática", 1882, "Literatura");
    inserir.run("Capitães da Areia", "Jorge Amado", "Companhia das Letras", 1937, "Romance")

}

export default banco