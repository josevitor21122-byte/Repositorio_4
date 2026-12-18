import express from "express";
import { ContatoRepository } from "./ContatoRepository"
import fs from "fs";
import path from "path"

const app = express();

const contatoRepository = new ContatoRepository()

app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.redirect("/contatos");
})

app.get("/contatos", (req, res) => {

    const contatos = contatoRepository.listarTodos()

    if (contatos.length === 0) {
        return res.send("<h1>Nenhum contato cadastrado!</h1>");
    }

    let tabela = ""

    contatos.forEach((contato) => {

        tabela += `
            <tr>
                <td>${contato.id}</td>
                <td>${contato.nome}</td>
                <td>${contato.telefone}</td>
                <td>${contato.email}</td>
                <td>${contato.empresa}</td>

                <td>
                    <form action="/contatos/excluir" method="POST">

                        <input
                            type="hidden"
                            name="id"
                            value="${contato.id}"
                        >

                        <button type="submit">Excluir</button>

                    </form>
                </td>
            </tr>`
    });

    let html = fs.readFileSync(
        path.resolve(process.cwd(), "public", "contatos.html"),
        "utf-8"
    )

    html = html.replace("{{contatos}}", tabela);

    res.send(html);
})

app.post("/contatos/excluir", (req, res) => {

    const id = Number(req.body.id)

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send("ID inválido!");
    }

    const contato = contatoRepository.buscarPorId(id);

    if (!contato) {
        return res.status(404).send("Contato não encontrado!");
    }

    contatoRepository.excluir(id);

    res.redirect("/contatos");

})

app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});