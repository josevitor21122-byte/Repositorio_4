import banco from "./database"
import { Funcionario } from "./Funcionario";

export class FuncionarioRepository {

    listarTodos(): Funcionario[] {

        const registros = banco.prepare(`
            SELECT * FROM funcionarios
        `).all() as Funcionario[];

        return registros.map((funcionario) => {
            return new Funcionario(
                funcionario.id,
                funcionario.nome,
                funcionario.cargo,
                funcionario.salario,
                funcionario.setor
            );
        });
    }

    buscarPorId(id: number): Funcionario | undefined {

        const funcionario = banco.prepare(`
            SELECT * FROM funcionarios WHERE id = ?
        `).get(id) as Funcionario | undefined;

        return funcionario;
    }

    atualizar(
        id: number,
        nome: string,
        cargo: string,
        salario: number,
        setor: string
    ): void {

        banco.prepare(`
            UPDATE funcionarios
            SET nome = ?,
                cargo = ?,
                salario = ?,
                setor = ?
            WHERE id = ?
        `).run(nome, cargo, salario, setor, id)

    }

}
