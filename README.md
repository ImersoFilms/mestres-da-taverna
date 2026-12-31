# Mestres da Taverna

Overlay em português para o modo Campos de Batalha do Hearthstone.

Este repositório serve as atualizações do programa. Quem já tem o programa instalado não precisa baixar nada daqui: abra **Ajustes** no painel e clique em **Procurar atualização**.

- `atualizacao.json`: versão mais nova, novidades e SHA-256 do pacote.
- `mestres-X.Y.Z.pacote`: arquivos do programa nessa versão.

- `servidor.json`: endereço do aprendizado da comunidade (vazio = desligado).
- `servidor/servidor.gs`: código do servidor que recebe os resumos.

## Aprendizado da comunidade

É opcional e começa desligado. Quem aceita envia um resumo só das partidas em que terminou no top 3 (solo) ou em 1º ou 2º (Duplas): modo, colocação, patch, herói, composição, cartas da mesa final e Grau da Taverna por turno. Não vão apelido, conta, adversários nem data. Dá para desligar nos Ajustes a qualquer momento.

## Segurança

O programa só lê o arquivo de log que o jogo grava. Não lê a memória e não joga por você.

Projeto de fã, sem vínculo com a Blizzard Entertainment.
