import fs from 'fs/promises';
import AlunoModel from '../models/AlunoModel.js';
import { processarFoto, removerFoto } from '../utils/fotoHelper.js';

export const uploadFoto = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'Nenhuma foto enviada.' });

        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const aluno = await AlunoModel.buscarPorId(parseInt(id));
        if (!aluno) {
            removerFoto(req.file.path);
            return res.status(404).json({ error: 'Registro não encontrado.' });
        }

        // Se já existir uma foto, remove a antiga antes de salvar a nova
        // catch é usado para evitar erros caso a foto antiga não exista ou já tenha sido removida
        if (aluno.foto) {
            await fs.unlink(aluno.foto).catch(() => {});
        }

        aluno.foto = await processarFoto(req.file.path);
        await aluno.atualizar();

        return res.json({ message: 'Foto salva com sucesso!', foto: aluno.foto });
    } catch (error) {
        console.error('Erro ao salvar foto:', error);
        return res.status(500).json({ error: 'Erro interno ao salvar a foto.' });
    }
};

export const verFoto = async (req, res) => {
    try {
        const { id } = req.params;
        if (isNaN(id))
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });

        const aluno = await AlunoModel.buscarPorId(parseInt(id));
        if (!aluno) return res.status(404).json({ error: 'Registro não encontrado.' });
        if (!aluno.foto)
            return res.status(404).json({ error: 'Este aluno não possui foto cadastrada.' });

        return res.sendFile(aluno.foto, { root: '.' });
        // root é necessário para garantir que o caminho seja resolvido corretamente
        // "." indica que o caminho é relativo à raiz do projeto
    } catch (error) {
        console.error('Erro ao buscar foto:', error);
        return res.status(500).json({ error: 'Erro ao buscar foto.' });
    }
};
