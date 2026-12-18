-- =============================================================
-- Descrição: Dados iniciais da tabela servicos (tipos de reparo).
-- Usa INSERT IGNORE para não duplicar ao reiniciar a aplicação.
-- Data de alteração: 2026-12-17
-- Autor: Wilton Almeida Oliveira
-- =============================================================

INSERT IGNORE INTO servicos (servico_id, nome, descricao, valor, tempo_estimado_horas) VALUES
(1,
 'Troca de tela ou vidro',
 'Substituição de display, touchscreen ou vidro frontal danificado ou trincado.',
 150.00, 1.50),

(2,
 'Troca de bateria',
 'Substituição da bateria com perda de autonomia, inchamento ou que não carrega adequadamente.',
 80.00, 1.00),

(3,
 'Reparo ou troca de conector de carga',
 'Limpeza, soldagem ou substituição do conector USB/Lightning que não carrega ou não reconhece o cabo.',
 90.00, 1.50),

(4,
 'Desoxidação ou limpeza interna',
 'Limpeza profissional de placa e componentes internos após contato com líquido ou acúmulo de sujeira.',
 100.00, 2.00),

(5,
 'Reparo de botões',
 'Correção ou substituição de botões físicos (power, volume, home) com falha de resposta ou travamento.',
 70.00, 1.00),

(6,
 'Reparo de alto-falante ou microfone',
 'Substituição ou reparo de alto-falante, fone de ouvido interno ou microfone com falha de áudio.',
 80.00, 1.50),

(7,
 'Troca de tampa traseira ou câmera',
 'Substituição de tampa traseira quebrada ou troca do módulo de câmera traseira ou frontal com defeito.',
 120.00, 1.50),

(8,
 'Software ou restauração',
 'Atualização de firmware, remoção de vírus, restauração de fábrica ou desbloqueio de conta.',
 60.00, 1.00),

(9,
 'Reparo avançado de placa',
 'Microssoldagem, reballing de chips BGA, troca de componentes SMD e diagnóstico de curto-circuito.',
 250.00, 4.00);
