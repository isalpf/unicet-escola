const db = require('../database/db');

class FrequenciaController {
  // Listar Todos
  static listarTodos(req, res) {
    // #swagger.tags = ['Frequência']
    // #swagger.summary = 'Lista todas as frequências cadastradas'
    const sql = 'SELECT * FROM frequencias';
    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      return res.status(200).json(rows);
    });
  }

  // Listar por Matrícula (histórico do aluno)
  static listarPorMatricula(req, res) {
    // #swagger.tags = ['Frequência']
    // #swagger.summary = 'Lista o histórico de chamadas de uma matrícula específica'
    const { matricula_id } = req.params;

    const sql = `
      SELECT
        frequencias.id,
        frequencias.matricula_id,
        estudantes.nome AS nomeEstudante,
        turmas.codigoTurma,
        frequencias.dataAula,
        frequencias.presente,
        CASE WHEN frequencias.presente = 1 THEN 'Presente' ELSE 'Falta' END AS statusPresenca
      FROM frequencias
      INNER JOIN matriculas ON matriculas.id = frequencias.matricula_id
      INNER JOIN estudantes ON estudantes.id = matriculas.estudante_id
      INNER JOIN turmas ON turmas.id = frequencias.turma_id
      WHERE frequencias.matricula_id = ?
      ORDER BY frequencias.dataAula DESC, frequencias.id DESC
    `;

    db.all(sql, [matricula_id], (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      return res.status(200).json(rows);
    });
  }

  // Salvar Frequência
  static salvar(req, res) {
    // #swagger.tags = ['Frequência']
    // #swagger.summary = 'Registra a frequência de um aluno em uma aula'
    const { matricula_id, turma_id, dataAula, presente } = req.body;

    if (!matricula_id || !turma_id || !dataAula || presente === undefined || presente === null || presente === '' || typeof presente === 'boolean') {
      return res.status(400).json({
        erro: 'matricula_id, turma_id, dataAula e presente são obrigatórios.'
      });
    }

    const valorPresente = Number(presente);
    if (!Number.isInteger(valorPresente) || (valorPresente !== 0 && valorPresente !== 1)) {
      return res.status(400).json({
        erro: 'O campo presente deve ser 1 (Presente) ou 0 (Falta).'
      });
    }

    const sql = `INSERT INTO frequencias (matricula_id, turma_id, dataAula, presente) VALUES (?, ?, ?, ?)`;
    db.run(sql, [matricula_id, turma_id, dataAula, valorPresente], function(err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT') {
          return res.status(400).json({
            erro: 'Violação de restrição: matricula_id ou turma_id inexistente.'
          });
        }
        return res.status(500).json({ erro: err.message });
      }

      // this.lastID retorna o ID gerado pelo banco
      return res.status(201).json({
        id: this.lastID,
        matricula_id,
        turma_id,
        dataAula,
        presente: valorPresente
      });
    });
  }

  // Editar Frequência
  static editar(req, res) {
    // #swagger.tags = ['Frequência']
    // #swagger.summary = 'Atualiza um registro de frequência'
    const { id } = req.params;
    const { matricula_id, turma_id, dataAula, presente } = req.body;

    if (!matricula_id ||
      !turma_id ||
      !dataAula ||
      presente === undefined ||
      presente === null ||
      presente === '' ||
      typeof presente === 'boolean')
      {
      return res.status(400).json({
        erro: 'matricula_id, turma_id, dataAula e presente são obrigatórios.'
      });
    }

      const valorPresente = Number(presente);
      if (!Number.isInteger(valorPresente) || (valorPresente !== 0 && valorPresente !== 1)) {
        return res.status(400).json({
          erro: 'O campo presente deve ser 1 (Presente) ou 0 (Falta).'
        });
      }

      const sql = `
      UPDATE frequencias
      SET matricula_id = ?, turma_id = ?, dataAula = ?, presente = ?
      WHERE id = ?
    `;

    db.run(sql, [matricula_id, turma_id, dataAula, valorPresente, id], function (err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT') {
          return res.status(400).json({
            erro: 'Violação de restrição: matricula_id ou turma_id inexistente.'
          });
        }
        return res.status(500).json({ erro: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ erro: 'Frequência não encontrada.' });
      }

      return res.status(200).json({
        id: Number(id),
        matricula_id,
        turma_id,
        dataAula,
        presente: valorPresente
      });
    });
  }

  // Deletar Frequência
  static deletar(req, res) {
    // #swagger.tags = ['Frequência']
    // #swagger.summary = 'Remove um registro de frequência pelo ID'
    const { id } = req.params;
    db.run("DELETE FROM frequencias WHERE id = ?", [id], function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      if (this.changes === 0) return res.status(404).json({ erro: "Frequência não encontrada." });
      return res.status(200).json({ mensagem: "Frequência removida com sucesso!" });
    });
  }
}
module.exports = FrequenciaController;
