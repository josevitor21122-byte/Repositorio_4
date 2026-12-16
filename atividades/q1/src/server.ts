
import Database from "better-sqlite3";
import readline from "readline";

const banco = new Database("biblioteca.db");

banco.exec(`
    CREATE TABLE IF NOT EXISTS livros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        autor TEXT NOT NULL,
        ano_publicacao INTEGER NOT NULL,
        quantidade INTEGER NOT NULL,
        UNIQUE(titulo, autor)
    )
`);

const entrada = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function perguntar(pergunta: string): Promise<string> {
    return new Promise((resolve) => {
        entrada.question(pergunta, resolve);
    });
}

async function main() {

    for (let i = 1; i <= 3; i++) {

        console.log(`\nCadastro do livro ${i}`);

        let titulo = await perguntar("Digite o título: ");

        while (titulo.trim() === "") {
            console.log("O título não pode ficar vazio!");
            titulo = await perguntar("Digite o título: ");
        }

        let autor = await perguntar("Digite o autor: ");

        while (autor.trim() === "") {
            console.log("O autor não pode ficar vazio!");
            autor = await perguntar("Digite o autor: ");
        }

        let ano = Number(await perguntar("Digite o ano de publicação: "));

        while (!Number.isInteger(ano) || ano <= 0) {
            console.log("Digite um ano inteiro positivo!");
            ano = Number(await perguntar("Digite o ano: "));
        }

        let quantidade = Number(await perguntar("Digite a quantidade: "));

        while (!Number.isInteger(quantidade) || quantidade < 0) {
            console.log("Digite uma quantidade válida!");
            quantidade = Number(await perguntar("Digite a quantidade: "));
        }

        const verificar = banco.prepare(
            "SELECT * FROM livros WHERE titulo = ? AND autor = ?"
        )

        const livroExiste = verificar.get(titulo.trim(), autor.trim())

        if (livroExiste) {
            console.log("Esse livro já está cadastrado!");
            i--
            continue
        }

        const cadastrar = banco.prepare(`
            INSERT INTO livros (titulo, autor, ano_publicacao, quantidade)
            VALUES (?, ?, ?, ?)
        `);

        cadastrar.run(titulo.trim(), autor.trim(), ano, quantidade);

        console.log("Livro cadastrado com sucesso!");
    }
    const livros = banco.prepare(
        "SELECT * FROM livros ORDER BY titulo ASC"
    ).all() as any[]

    for (const livro of livros) {
        console.log("ID:", livro.id);
        console.log("Título:", livro.titulo);
        console.log("Autor:", livro.autor);
        console.log("Ano:", livro.ano_publicacao);
        console.log("Quantidade:", livro.quantidade);
    }

    entrada.close();
    banco.close();
}

main();
