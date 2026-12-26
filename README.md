<p align="center">
  <img src="docs/imagens/banner.png" alt="Nogaudio" width="100%">
</p>

<p align="center">
  Português · <a href="README.en.md">English</a>
</p>

# Nogaudio

Um player de música para Android, grátis e de código aberto, para quem cansou de pagar streaming e passou a baixar as próprias músicas.

A ideia é ter o conforto dos grandes apps de streaming, com o visual e o jeito de usar que você já conhece, sem a parte ruim: nada de anúncio, mensalidade, conta, rastreio ou depender de internet.

E ele se ajusta a você, não o contrário. Do tema e das cores à tela do player, do mini player à barra de baixo, das listas aos gestos, dá para deixar bem discreto ou mudar o app quase inteiro.

Ainda tem bastante coisa chegando, como outros idiomas, uma retrospectiva de fim de ano para compartilhar, mais personalização, widgets e equalizador.

O Nogaudio não baixa músicas, ele toca as que estão no seu celular. Por enquanto, está só em português.

## Telas

| Biblioteca | Tocando agora | Fila | Configurações |
| --- | --- | --- | --- |
| ![Biblioteca](docs/imagens/biblioteca.png) | ![Player](docs/imagens/player.png) | ![Fila](docs/imagens/fila.png) | ![Configurações](docs/imagens/configuracoes.png) |

## Baixar

Baixe o `Nogaudio.apk` na página de [versões](../../releases) e abra no celular. Se o Android pedir, permita a instalação. Depois é só liberar o acesso às músicas e escolher as pastas.

Precisa de Android 5.1 ou mais novo. Até agora foi testado no Android 13.

## Compilar

O APK é gerado pelo GitHub Actions, então não precisa de Android Studio: faça um fork, abra a aba Actions, rode "Gerar APK" e baixe o arquivo em Artifacts. Para assinar com uma chave sua, crie os segredos `NOGAUDIO_KEYSTORE` (base64, apelido `nogaudio`) e `NOGAUDIO_KEYSTORE_PASSWORD`. Sem eles, o APK sai em modo de teste.

A interface fica em `www`, a parte em Java em `native` e os ajustes do projeto Android em `scripts`.

## Contato

Achou um erro ou teve uma ideia? Abra uma [issue](../../issues).

## Licença

[GPL-3.0](LICENSE), Kleber A., 2026. Usa [Capacitor](https://github.com/ionic-team/capacitor) (MIT), [Material Icons](https://github.com/google/material-design-icons) e AndroidX (Apache 2.0).
