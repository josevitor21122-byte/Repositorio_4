import express, { Request, Response } from "express"
import sqlite3 from "sqlite3"

const app = express()

app.use(express.urlencoded({ extended: true }))
app.use(express.static("public"))

const db = new sqlite3.Database("contatos.db")

db.run(`
    CREATE TABLE IF NOT EXISTS contatos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        telefone TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE
    )
`)

app.post("/contatos", (req: Request, res: Response) => {

    const { nome, telefone, email } = req.body;

    if (!nome || !telefone || !email) {
        return res.send("Preencha todos os campos!")
    }

    const validarEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!validarEmail.test(email)) {
        return res.send("E-mail inválido!")
    }

    db.run(
        "INSERT INTO contatos (nome, telefone, email) VALUES (?, ?, ?)",
        [nome, telefone, email],
        function (erro: Error | null){

            if (erro) {
                return res.send("E-mail já cadastrado!")
            }

            res.send("Contato cadastrado com sucesso! <a href='/'>Voltar</a>")
        }
    );

})

app.get("/contatos", (req: Request, res: Response) => {

    const nome = req.query.nome as string;

    let sql = "SELECT * FROM contatos";
    let dados: string[] = [];

    if (nome) {
        sql += " WHERE nome LIKE ?";
        dados.push("%" + nome + "%");
    }

    db.all(sql, dados, (erro, contatos: any[]) => {

        if (erro) {
            return res.send("Erro ao buscar contatos!");
        }

        if (!contatos) {
            return res.send("Nenhum contato encontrado!");
        }

        let tabela = `
            <h1>Agenda de Contatos</h1>

            <table border="1">
                <tr>
                    <th>Nome</th>
                    <th>Telefone</th>
                    <th>E-mail</th>
                </tr>
        `;

        contatos.forEach((contato) => {
            tabela += `
                <tr>
                    <td>${contato.nome}</td>
                    <td>${contato.telefone}</td>
                    <td>${contato.email}</td>
                </tr>
            `;
        });

        tabela += `
            </table>
            <br>
            <a href="/">Voltar</a>
        `;

        res.send(tabela);

    });

});

app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});