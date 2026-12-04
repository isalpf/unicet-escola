class Ocorrencia {
    constructor(id, estudante_id, dataOcorrencia, tipo, descricao) {
        this.id = id;
        this.estudante_id = estudante_id;
        this.dataOcorrencia = dataOcorrencia;
        this.tipo = tipo;
        this.descricao = descricao;
    }
}

module.exports = Ocorrencia;