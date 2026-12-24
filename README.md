# umpresenteparavoce 🎁

Um presentinho de zueira: uma caixinha fofa na neve que, quando aberta, vira festa com dedo do meio balançando, línguas de fora e música.

## Testar no computador

Precisa do arquivo de vídeo na mesma pasta do `index.html`. Abre com duplo clique ou por um servidor local:

```
python -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Mandar para alguém

No GitHub: Settings, Pages, Deploy from a branch, `main` e `/ (root)`. O link fica `https://ofaceoff.github.io/umpresenteparavoce/`.

## O que mexe no celular

| Efeito | Onde funciona |
| --- | --- |
| Vibração no ritmo | Android (o iPhone não deixa sites vibrarem) |
| Cor da barra do navegador mudando | depende do navegador; a página inteira muda em todos |
| Inclinar o aparelho move o dedo e os emojis | Android |
| Chacoalhar solta mais emojis | Android |

## Ajustes

Os textos (nome, grito, recado e faixa do avião) ficam no `index.html`. No topo do `script.js`:

| Campo | O que muda |
| --- | --- |
| `video` | nome do arquivo de vídeo |
| `inicio` | segundo do vídeo em que a música começa, logo depois que a festa entra |
| `tremer` | quanto tempo a caixa treme antes de abrir, em milissegundos |
| `tampa` | quanto tempo a tampa leva voando antes da festa entrar, em milissegundos |
| `bpm` | ritmo do balanço, das cores e da vibração |

Se o vídeo for apagado, a festa continua funcionando, só que sem som.
