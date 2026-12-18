import express from "express"
import { LivroRepository } from "./LivroRepository";
import fs from "fs";
import path from "path"

const app = express()

const livroRepository = new LivroRepository()

app.use(express.urlencoded({ extended: true }))

function escapar(texto: string): string {
    return texto.replace(/[&<>"']/g, (caractere) => {
        const entidades: { [key: string]: string } = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entidades[caractere];
    });
}

app.get("/", (req, res) => {
    res.redirect("/livros");
})

app.get("/livros", (req, res) => {

    const busca = typeof req.query.busca === "string"
        ? req.query.busca.trim()
        : "";

    let livros

    if (busca !== "") {
        livros = livroRepository.pesquisar(busca);
    } else {
        livros = livroRepository.listarTodos();
    }

    let tabela = ""

    livros.forEach((livro) => {

        tabela += `
            <tr>
                <td>${livro.id}</td>
                <td>${escapar(livro.titulo)}</td>
                <td>${escapar(livro.autor)}</td>
                <td>${escapar(livro.editora)}</td>
                <td>${livro.ano}</td>
                <td>${escapar(livro.categoria)}</td>

                <td>
                    <a href="/livros/editar?id=${livro.id}">
                        <button>Editar</button>
                    </a>

                    <form action="/livros/excluir" method="POST">

                        <input
                            type="hidden"
                            name="id"
                            value="${livro.id}"
                        >

                        <button type="submit">Excluir</button>

                    </form>
                </td>
            </tr>
        `;
    })

    let mensagem = ""

    if (livros.length === 0) {
        mensagem = "<h3>Nenhum livro encontrado!</h3>";
    }

    if (req.query.cadastrado === "1") {
        mensagem = "<h3>Livro cadastrado com sucesso!</h3>"
    }

    if (req.query.atualizado === "1") {
        mensagem = "<h3>Livro atualizado com sucesso!</h3>";
    }

    if (req.query.excluido === "1") {
        mensagem = "<h3>Livro excluído com sucesso!</h3>"
    }

    let html = fs.readFileSync(
        path.resolve(process.cwd(), "public", "livros.html"),
        "utf-8"
    )

    html = html.replace("{{livros}}", tabela);
    html = html.replace("{{mensagem}}", mensagem);
    html = html.replace("{{busca}}", escapar(busca));

    res.send(html);

})

app.get("/livros/novo", (req, res) => {

    const html = fs.readFileSync(
        path.resolve(process.cwd(), "public", "cadastrar.html"),
        "utf-8"
    )

    res.send(html)

})

app.post("/livros/cadastrar", (req, res) => {

    const titulo = req.body.titulo;
    const autor = req.body.autor;
    const editora = req.body.editora;
    const ano = Number(req.body.ano);
    const categoria = req.body.categoria;

    if (
        typeof titulo !== "string" ||
        typeof autor !== "string" ||
        typeof editora !== "string" ||
        typeof categoria !== "string" ||
        !titulo.trim() ||
        !autor.trim() ||
        !editora.trim() ||
        !categoria.trim() ||
        !Number.isInteger(ano) ||
        ano <= 0
    ) {
        return res.status(400).send("Dados inválidos!");
    }

    livroRepository.cadastrar(
        titulo.trim(),
        autor.trim(),
        editora.trim(),
        ano,
        categoria.trim()
    )

    res.redirect("/livros?cadastrado=1");

})

app.get("/livros/editar", (req, res) => {

    const id = Number(req.query.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send("ID inválido!");
    }

    const livro = livroRepository.buscarPorId(id);

    if (!livro) {
        return res.status(404).send("Livro não encontrado!");
    }

    let html = fs.readFileSync(
        path.resolve(process.cwd(), "public", "editar.html"),
        "utf-8"
    )

    html = html.replace("{{id}}", String(livro.id));
    html = html.replace("{{titulo}}", escapar(livro.titulo));
    html = html.replace("{{autor}}", escapar(livro.autor));
    html = html.replace("{{editora}}", escapar(livro.editora));
    html = html.replace("{{ano}}", String(livro.ano));
    html = html.replace("{{categoria}}", escapar(livro.categoria));

    res.send(html)

})

app.post("/livros/atualizar", (req, res) => {

    const id = Number(req.body.id)
    const titulo = req.body.titulo;
    const autor = req.body.autor;
    const editora = req.body.editora
    const ano = Number(req.body.ano);
    const categoria = req.body.categoria

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        typeof titulo !== "string" ||
        typeof autor !== "string" ||
        typeof editora !== "string" ||
        typeof categoria !== "string" ||
        !titulo.trim() ||
        !autor.trim() ||
        !editora.trim() ||
        !categoria.trim() ||
        !Number.isInteger(ano) ||
        ano <= 0
    ) {
        return res.status(400).send("Dados inválidos!");
    }

    const livro = livroRepository.buscarPorId(id);

    if (!livro) {
        return res.status(404).send("Livro não encontrado!")
    }

    livroRepository.atualizar(
        id,
        titulo.trim(),
        autor.trim(),
        editora.trim(),
        ano,
        categoria.trim()
    )

    res.redirect("/livros?atualizado=1")

})

app.post("/livros/excluir", (req, res) => {

    const id = Number(req.body.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send("ID inválido!");
    }

    const livro = livroRepository.buscarPorId(id);

    if (!livro) {
        return res.status(404).send("Livro não encontrado!");
    }

    livroRepository.excluir(id)

    res.redirect("/livros?excluido=1")

})

app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});
