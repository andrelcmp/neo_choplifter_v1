# NEO-CHOPLIFTER 32-BIT

![Game Screenshot](https://raw.githubusercontent.com/Andre/neo_choplifter_v1/main/assets/readme-banner.jpg) *(Substitua este link pela imagem do seu jogo quando possível)*

**Neo-Choplifter 32-Bit** é uma recriação tática e moderna do clássico jogo de resgate `Choplifter`, construída inteiramente do zero com HTML5 Canvas e Vanilla JavaScript. 

A missão é simples, mas intensa: pilotar seu helicóptero atrás das linhas inimigas, destruir ameaças blindadas, resgatar prisioneiros de guerra (POWs) dos quartéis, e retorná-los em segurança à sua base, tudo isso embalado em uma roupagem visual que remete aos clássicos jogos de 32-bits.

## 🕹️ Como Jogar

O jogo pode ser jogado pelo teclado do computador:

*   **Setas Direcionais (Cima, Baixo, Esquerda, Direita):** Controlam a aceleração e inclinação do helicóptero.
*   **Tecla `Z`:** Disparar (Canhão principal).
*   **Tecla `X`:** Virar o helicóptero (muda a direção que o helicóptero está apontando - Frente ou Costas).
*   *O resgate é automático. Aterrisse com cuidado perto dos prisioneiros recém-libertados (depois de explodir os prédios) e eles embarcarão. Volte para a base (`H`) e pouse para que eles desembarquem.*

## ✨ Características Principais

*   **Motor Físico Próprio:** Movimentação e gravidade customizadas para um helicóptero ágil, incluindo sistema de partículas para poeira, explosões e fumaça.
*   **Inimigos Diversificados:** Enfrente uma resistência pesada que inclui Soldados (Infantaria), Jipes rápidos que atiram mísseis, e Tanques blindados difíceis de derrubar.
*   **Sistema de Resgate Completo:** Prédios destrutíveis libertam POWs. O jogador deve gerenciar o espaço no helicóptero, pois a capacidade não é infinita, forçando retornos estratégicos à base.
*   **Geração de Nível:** O terreno apresenta ondulações, com bases aliadas e território inimigo bem demarcados.
*   **Zero Frameworks:** Jogo desenvolvido apenas com `HTML`, `CSS` e `JavaScript` puro.

## 🛠️ Tecnologias Utilizadas

*   HTML5 (Canvas API para a renderização gráfica)
*   CSS3 (Estilização de UI e Menus Overlays)
*   Vanilla JavaScript (ES6+ para lógica do jogo, classes ES6, entidades, física e loop principal)
*   Web Audio API (para geração de efeitos sonoros dinâmicos criados por código)

## 🚀 Como Executar o Projeto Localmente

Como o projeto faz uso extensivo de Módulos ES6 e para evitar problemas de bloqueio de CORS ao carregar arquivos `file://`, é necessário rodar o jogo através de um servidor local.

### Usando VSCode (Recomendado)
1. Instale a extensão **Live Server**.
2. Abra a pasta do projeto no VSCode.
3. Clique com o botão direito no arquivo `index.html` e selecione **"Open with Live Server"**.

### Usando Python
Se você tiver o Python instalado, pode levantar um servidor rápido:
```bash
# Navegue até a pasta do projeto e rode no terminal:
python -m http.server 8000
```
Depois é só abrir o navegador em `http://localhost:8000`.

### Usando Node.js (http-server)
```bash
npx http-server . -c-1
```

## 📂 Estrutura de Diretórios

```text
neo_choplifter_v1/
├── assets/          # (Opcional - para imagens externas, se existirem)
├── js/              # Lógica do Core do Jogo
│   ├── entities/    # Classes para cada ator (Helicopter, Tank, Jeep, Pow, Particle, etc.)
│   ├── audio.js     # Sintetizador de áudio via código
│   ├── game.js      # Loop Principal (Update e Draw)
│   ├── main.js      # Inicialização, Event Listeners do Teclado
│   ├── physics.js   # Controle de Física e Colisões
│   └── renderer.js  # Desenho no Canvas
├── index.html       # Arquivo Principal
└── style.css        # Estilos das telas de início e game over
```

## 📜 Licença

Este projeto é open-source. Sinta-se à vontade para fazer um fork, propor melhorias no código da física, introduzir novos inimigos ou refinar a pixel art em Canvas!
