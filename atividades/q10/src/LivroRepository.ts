import banco from "./database";
import { Livro } from "./Livro"

export class LivroRepository {

    listarTodos(): Livro[] {

        const registros = banco.prepare(`
            SELECT * FROM livros
        `).all() as Livro[]

        return registros.map((livro) => {
            return new Livro(
                livro.id,
                livro.titulo,
                livro.autor,
                livro.editora,
                livro.ano,
                livro.categoria
            )
        })
    }

    buscarPorId(id: number): Livro | undefined {

        const livro = banco.prepare(`
            SELECT * FROM livros WHERE id = ?
        `).get(id) as Livro | undefined;

        return livro
    }

    cadastrar(
        titulo: string,
        autor: string,
        editora: string,
        ano: number,
        categoria: string
    ): void {

        banco.prepare(`
            INSERT INTO livros (titulo, autor, editora, ano, categoria)
            VALUES (?, ?, ?, ?, ?)
        `).run(titulo, autor, editora, ano, categoria)

    }

    atualizar(
        id: number,
        titulo: string,
        autor: string,
        editora: string,
        ano: number,
        categoria: string
    ): void {

        banco.prepare(`
            UPDATE livros
            SET titulo = ?,
                autor = ?,
                editora = ?,
                ano = ?,
                categoria = ?
            WHERE id = ?
        `).run(titulo, autor, editora, ano, categoria, id);

    }

    excluir(id: number): void {

        banco.prepare(`
            DELETE FROM livros WHERE id = ?
        `).run(id);

    }

    pesquisar(termo: string): Livro[] {

        const registros = banco.prepare(`
            SELECT * FROM livros
            WHERE titulo LIKE ? OR autor LIKE ?
        `).all(`%${termo}%`, `%${termo}%`) as Livro[];

        return registros.map((livro) => {
            return new Livro(
                livro.id,
                livro.titulo,
                livro.autor,
                livro.editora,
                livro.ano,
                livro.categoria
            );
        });
    }

}
