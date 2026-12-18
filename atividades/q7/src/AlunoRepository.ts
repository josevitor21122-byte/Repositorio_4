import banco from "./database";
import { Aluno } from "./aluno";

export class AlunoRepository {

    listarTodos(): Aluno[] {

        const registros = banco.prepare(`
            SELECT * FROM alunos
        `).all() as Aluno[]

        return registros.map((registro) => {
            return new Aluno(
                registro.id,
                registro.nome,
                registro.matricula,
                registro.email,
                registro.curso
            )
        })
    }
}