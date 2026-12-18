import banco from "./database";
import { Contato } from "./Contato"

export class ContatoRepository {

    listarTodos(): Contato[] {

        const registros = banco.prepare(`
            SELECT * FROM contatos
        `).all() as Contato[]

        return registros.map((contato) => {
            return new Contato(
                contato.id,
                contato.nome,
                contato.telefone,
                contato.email,
                contato.empresa
            );
        })
    }

    buscarPorId(id: number): Contato | undefined {

        const contato = banco.prepare(`
            SELECT * FROM contatos WHERE id = ?
        `).get(id) as Contato | undefined;

        return contato
    }

    excluir(id: number): void {

        banco.prepare(`
            DELETE FROM contatos WHERE id = ?
        `).run(id);

    }
}