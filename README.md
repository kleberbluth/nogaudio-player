<p align="center">
  <img src="docs/imagens/banner.png" alt="Nogaudio" width="100%">
</p>

<p align="center">
  Português · <a href="README.en.md">English</a>
</p>

# Nogaudio

O Nogaudio é um player de música offline para aqueles que cansaram de pagar streaming, com preços altos, que só sobem mais e mais, anúncios excessivos e tantas outras coisas empurradas em sua tela, e decidiram aderir ao bom e velho movimento de baixar as próprias músicas. Com aparência e funcionalidades baseadas nos apps mais conhecidos, o Nogaudio é perfeito para quem vem de lá.

Biblioteca, playlists, fila e player seguem um formato familiar, para uma experiência confortável desde o primeiro uso.

A personalização vai de temas e cores até o player, o mini player, a barra de baixo, as listas e os gestos. O visual pode ser discreto ou completamente diferente.

Leve e fluido, pensado também para celulares mais simples. Gratuito, de código aberto, sem anúncios, sem conta e sem internet.

Novidades planejadas incluem outros idiomas, retrospectiva, widgets e equalizador.

## Telas

| Biblioteca | Tocando agora | Fila | Configurações |
| --- | --- | --- | --- |
| ![Biblioteca](docs/imagens/biblioteca.png) | ![Player](docs/imagens/player.png) | ![Fila](docs/imagens/fila.png) | ![Configurações](docs/imagens/configuracoes.png) |

## Baixar

O APK está na página de [versões](../../releases). Depois de instalar, basta permitir o acesso às músicas e escolher as pastas. Requer Android 5.1 ou mais novo.

As músicas precisam estar no aparelho, pois o app não faz downloads. Disponível em português.

## Compilar

O APK é gerado pelo GitHub Actions, no fluxo "Gerar APK". Para assinar com chave própria, são usados os segredos `NOGAUDIO_KEYSTORE` (base64, apelido `nogaudio`) e `NOGAUDIO_KEYSTORE_PASSWORD`.

## Contato

Erros e ideias podem ser enviados pelas [issues](../../issues).

## Licença

[GPL-3.0](LICENSE), Kleber A. Projeto pessoal, feito no tempo livre.

Usa [Capacitor](https://github.com/ionic-team/capacitor) (MIT), [Material Icons](https://github.com/google/material-design-icons) e AndroidX (Apache 2.0).
