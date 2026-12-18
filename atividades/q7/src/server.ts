
import express from "express";
import { AlunoRepository } from "./alunoRepository";
import fs from "fs";

const app = express();

const alunoRepository = new AlunoRepository();

app.get("/alunos", (req, res) => {

    const alunos = alunoRepository.listarTodos();

    if (alunos.length === 0) {
        return res.send("<h1>Nenhum aluno cadastrado!</h1>");
    }

    let tabela = "";

    alunos.forEach((aluno) => {
        tabela += `
            <tr>
                <td>${aluno.id}</td>
                <td>${aluno.nome}</td>
                <td>${aluno.matricula}</td>
                <td>${aluno.email}</td>
                <td>${aluno.curso}</td>
            </tr>
        `;
    });

    let html = fs.readFileSync("./public/alunos.html", "utf-8");

    html = html.replace("{{alunos}}", tabela);

    res.send(html);

});
app.get("/", (req, res) => {
    res.redirect("/alunos");
})
app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});
