import express from "express";
import { FuncionarioRepository } from "./FuncionarioRepository"
import fs from "fs"
import path from "path";

const app = express()

const funcionarioRepository = new FuncionarioRepository();

app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.redirect("/funcionarios");
});

// Rota para listar funcionários
app.get("/funcionarios", (req, res) => {

    const funcionarios = funcionarioRepository.listarTodos();

    if (funcionarios.length === 0) {
        return res.send("<h1>Nenhum funcionário cadastrado!</h1>");
    }

    let tabela = "";

    funcionarios.forEach((funcionario) => {

        tabela += `
            <tr>
                <td>${funcionario.id}</td>
                <td>${funcionario.nome}</td>
                <td>${funcionario.cargo}</td>
                <td>${funcionario.salario}</td>
                <td>${funcionario.setor}</td>

                <td>
                    <a href="/funcionarios/editar?id=${funcionario.id}">
                        <button>Editar</button>
                    </a>
                </td>
            </tr>
        `
    })

    let mensagem = "";

    if (req.query.atualizado === "1") {
        mensagem = "<h3>Funcionário atualizado com sucesso!</h3>";
    }

    let html = fs.readFileSync(
        path.resolve(process.cwd(), "public", "funcionarios.html"),
        "utf-8"
    );

    html = html.replace("{{funcionarios}}", tabela);
    html = html.replace("{{mensagem}}", mensagem);

    res.send(html);

});

// Rota para abrir o formulário de edição
app.get("/funcionarios/editar", (req, res) => {

    const id = Number(req.query.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send("ID inválido!");
    }

    const funcionario = funcionarioRepository.buscarPorId(id);

    if (!funcionario) {
        return res.status(404).send("Funcionário não encontrado!");
    }

    let html = fs.readFileSync(
        path.resolve(process.cwd(), "public", "editar.html"),
        "utf-8"
    );

    html = html.replace("{{id}}", String(funcionario.id));
    html = html.replace("{{nome}}", funcionario.nome);
    html = html.replace("{{cargo}}", funcionario.cargo);
    html = html.replace("{{salario}}", String(funcionario.salario));
    html = html.replace("{{setor}}", funcionario.setor);

    res.send(html);

});

// Rota para atualizar funcionário
app.post("/funcionarios/atualizar", (req, res) => {

    const id = Number(req.body.id);
    const nome = req.body.nome;
    const cargo = req.body.cargo;
    const salario = Number(req.body.salario);
    const setor = req.body.setor;

    // Verificar os dados
    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        typeof nome !== "string" ||
        typeof cargo !== "string" ||
        typeof setor !== "string" ||
        !nome.trim() ||
        !cargo.trim() ||
        !setor.trim() ||
        !Number.isFinite(salario) ||
        salario < 0
    ) {
        return res.status(400).send("Dados inválidos!");
    }

    // Verificar se o funcionário existe
    const funcionario = funcionarioRepository.buscarPorId(id);

    if (!funcionario) {
        return res.status(404).send("Funcionário não encontrado!");
    }

    // Atualizar os dados
    funcionarioRepository.atualizar(
        id,
        nome.trim(),
        cargo.trim(),
        salario,
        setor.trim()
    );

    // Voltar para a listagem
    res.redirect("/funcionarios?atualizado=1");

});

// Iniciar servidor
app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});
