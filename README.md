# Mestres da Taverna

Overlay em português para o modo Campos de Batalha do Hearthstone.

Este repositório serve as atualizações do programa. Quem já tem o programa instalado não precisa baixar nada daqui: abra **Ajustes** no painel e clique em **Procurar atualização**.

- `atualizacao.json`: versão mais nova, novidades e SHA-256 do pacote.
- `mestres-X.Y.Z.pacote`: arquivos do programa nessa versão.

- `servidor.json`: endereço do aprendizado da comunidade (vazio = desligado).
- `servidor/servidor.gs`: código do servidor que recebe os resumos.

## Aprendizado da comunidade

É opcional e começa desligado. Quem aceita envia um resumo só das partidas em que terminou no top 3 (solo) ou em 1º ou 2º (Duplas): modo, colocação, patch, herói, composição, cartas da mesa final e Grau da Taverna por turno. Não vão apelido, conta, adversários nem data. Dá para desligar nos Ajustes a qualquer momento.

## Ranking

Também é opcional. Quem entra mostra aos outros participantes: nick, pontos, partidas, vitórias e quantas foram no Modo Professor. O programa envia modo, colocação, combates vencidos, total de combates e se foi no Modo Professor. Sem nick escolhido, usa o nome no jogo, sem o número da conta. A disputa recomeça todo mês, e sair apaga os pontos.

Pontos: 1 por combate vencido. Solo: 20, 14, 10 e 6 do 1º ao 4º. Duplas: 20 e 10 para 1º e 2º. No Modo Professor, tudo vale 1,5 vez. Até 25 partidas por dia.

## Segurança

O programa só lê o arquivo de log que o jogo grava. Não lê a memória e não joga por você.

Projeto de fã, sem vínculo com a Blizzard Entertainment.
