document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btnCalcular').addEventListener('click', calcularAlocacao);
    document.getElementById('btnCopiar').addEventListener('click', copiarResultado);
    document.getElementById('btnBaixar').addEventListener('click', baixarResultado);
});

/**
 * Função utilitária para formatar valores numéricos como moeda brasileira (R$).
 * @param {number} valor O valor a ser formatado.
 * @returns {string} O valor formatado como R$ X.XXX,XX.
 */
function formatarMoeda(valor) {
    if (isNaN(valor)) return 'R$ 0,00';
    return `R$ ${valor.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

/**
 * MEMÓRIA DE CÁLCULO CENTRAL: Realiza o cálculo da Alocação Ótima e atualiza a interface.
 * O objetivo é confrontar a Lei da Escassez (Renda Líquida vs. Total Planejado).
 */
function calcularAlocacao() {
    // 1. Coleta e validação dos dados de entrada
    const rendaLiquida = parseFloat(document.getElementById('rendaLiquida').value) || 0;
    const pctSeguranca = parseFloat(document.getElementById('pctSeguranca').value) || 0;
    const pctFuturo = parseFloat(document.getElementById('pctFuturo').value) || 0;
    const pctPresente = parseFloat(document.getElementById('pctPresente').value) || 0;

    const resultArea = document.getElementById('resultArea');
    const resMensagem = document.getElementById('resMensagem');

    if (rendaLiquida <= 0) {
        alert("🚨 ERRO: Por favor, preencha o campo Renda Líquida Mensal com um valor maior que zero.");
        resultArea.style.display = 'none';
        return;
    }

    // 2. Cálculos da Alocação (Aplicação da Lei da Escassez)
    const totalPct = pctSeguranca + pctFuturo + pctPresente;
    const totalAlocado = (rendaLiquida * totalPct) / 100;
    const saldoChute = rendaLiquida - totalAlocado; // Saldo do Chute: Renda sem propósito (se positivo) ou Excesso (se negativo)

    const valSeguranca = (rendaLiquida * pctSeguranca) / 100;
    const valFuturo = (rendaLiquida * pctFuturo) / 100;
    const valPresente = (rendaLiquida * pctPresente) / 100;

    // 3. Atualização dos resultados principais na interface
    document.getElementById('resRenda').textContent = formatarMoeda(rendaLiquida);
    document.getElementById('resTotalPct').textContent = `${totalPct.toFixed(0)}%`;
    document.getElementById('resSaldoChute').textContent = formatarMoeda(saldoChute);

    // 4. Atualização da tabela de detalhamento
    document.getElementById('detPctSeguranca').textContent = `${pctSeguranca.toFixed(0)}%`;
    document.getElementById('detValSeguranca').textContent = formatarMoeda(valSeguranca);
    document.getElementById('detPctFuturo').textContent = `${pctFuturo.toFixed(0)}%`;
    document.getElementById('detValFuturo').textContent = formatarMoeda(valFuturo);
    document.getElementById('detPctPresente').textContent = `${pctPresente.toFixed(0)}%`;
    document.getElementById('detValPresente').textContent = formatarMoeda(valPresente);

    // 5. Geração da Mensagem e Estilização (Análise da Escassez)
    let mensagemTexto = '';
    let mensagemClasse = '';
    let corSaldo = '';

    if (totalPct < 100) {
        // Alocação subutilizada (Saldo do Chute positivo)
        mensagemTexto = `SUCESSO! Sua alocação está em ${totalPct.toFixed(0)}%. Você tem ${formatarMoeda(saldoChute)} sobrando. Esse valor é o seu "Saldo do Chute" e precisa ser alocado. Use a lei da Escassez para dar um propósito a ele!`;
        mensagemClasse = 'warning';
        corSaldo = '#ffc107'; // Amarelo
    } else if (totalPct === 100) {
        // Alocação ótima (Zero Chute)
        mensagemTexto = 'PERFEITO! Sua alocação está em 100%. Você resolveu os Problemas Econômicos Fundamentais da sua renda. ZERO CHUTE!';
        mensagemClasse = 'success';
        corSaldo = '#28a745'; // Verde
    } else { 
        // Violação da Escassez (Alocação excedida)
        mensagemTexto = `ALERTA DE ESCASSEZ! Sua alocação excedeu sua renda em ${formatarMoeda(-saldoChute)}. É impossível. Você está violando a Lei da Escassez. Reveja suas prioridades e aplique o Custo de Oportunidade. É hora de CORTAR!`;
        mensagemClasse = 'danger';
        corSaldo = '#dc3545'; // Vermelho
    }

    resMensagem.textContent = mensagemTexto;
    resMensagem.className = 'message ' + mensagemClasse;
    
    document.querySelector('.saldo-box p').style.color = corSaldo;
    document.querySelector('.total-box p').style.color = (totalPct > 100) ? '#dc3545' : '#007bff';

    resultArea.style.display = 'block';
}

/**
 * Prepara o texto formatado para cópia e download.
 * @returns {string} O relatório completo em formato de texto simples.
 */
function getResultadoTexto() {
    const rendaLiquida = parseFloat(document.getElementById('rendaLiquida').value) || 0;
    const pctSeguranca = parseFloat(document.getElementById('pctSeguranca').value) || 0;
    const pctFuturo = parseFloat(document.getElementById('pctFuturo').value) || 0;
    const pctPresente = parseFloat(document.getElementById('pctPresente').value) || 0;

    const totalPct = pctSeguranca + pctFuturo + pctPresente;
    const totalAlocado = (rendaLiquida * totalPct) / 100;
    const saldoChute = rendaLiquida - totalAlocado;

    const valSeguranca = (rendaLiquida * pctSeguranca) / 100;
    const valFuturo = (rendaLiquida * pctFuturo) / 100;
    const valPresente = (rendaLiquida * pctPresente) / 100;
    
    let mensagem = document.getElementById('resMensagem').textContent || "Aguardando cálculo...";

    let texto = `
MÉTODO ZERO CHUTE - PLANO DE ALOCAÇÃO ÓTIMA
=============================================
PROBLEMA ECONÔMICO: Escassez de Recurso (Renda)
DATA DO CÁLCULO: ${new Date().toLocaleDateString('pt-BR')}

DADOS DE ENTRADA:
- Renda Líquida Mensal: ${formatarMoeda(rendaLiquida)}

ALOCAÇÃO PLANEJADA:
- Segurança/Dívidas (O QUE ALOCAR): ${pctSeguranca.toFixed(0)}% (${formatarMoeda(valSeguranca)})
- Investimentos Futuro (PARA QUEM ALOCAR): ${pctFuturo.toFixed(0)}% (${formatarMoeda(valFuturo)})
- Lazer/Qualidade de Vida (COMO ALOCAR): ${pctPresente.toFixed(0)}% (${formatarMoeda(valPresente)})

RESUMO DA ESCASSEZ:
- Alocação Total Planejada: ${totalPct.toFixed(0)}%
- Valor Total Alocado: ${formatarMoeda(totalAlocado)}
- Saldo do Chute (Renda Sem Propósito): ${formatarMoeda(saldoChute)}

MENSAGEM ZERO CHUTE:
${mensagem}

-- FIM DO PLANO --
`;
    return texto.trim();
}

/**
 * Função para copiar o relatório para a área de transferência.
 */
function copiarResultado() {
    const resultadoTexto = getResultadoTexto();
    navigator.clipboard.writeText(resultadoTexto).then(() => {
        alert('Resultado copiado para a área de transferência!');
    }).catch(err => {
        console.error('Erro ao copiar: ', err);
        alert('Erro ao copiar o resultado. Tente novamente.');
    });
}

/**
 * Função para baixar o relatório em um arquivo .TXT.
 */
function baixarResultado() {
    const resultadoTexto = getResultadoTexto();
    const nomeArquivo = `Plano_Zero_Chute_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.txt`;
    
    const blob = new Blob([resultadoTexto], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = nomeArquivo;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}