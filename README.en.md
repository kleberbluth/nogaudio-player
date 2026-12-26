<p align="center">
  <img src="docs/imagens/banner.png" alt="Nogaudio" width="100%">
</p>

<p align="center">
  <a href="README.md">Português</a> · English
</p>

# Nogaudio

Nogaudio is an offline music player for people who got tired of paying for streaming, with high prices that only keep climbing, too many ads and so many other things pushed onto their screen, and decided to go back to the good old habit of downloading their own songs. With a look and features based on the best-known apps, Nogaudio is perfect for anyone coming from them.

Library, playlists, queue and player follow a familiar layout, comfortable from the first use.

Customization goes from themes and colors to the player, mini player, bottom bar, lists and gestures. It can look subtle or completely different.

Light and smooth, also made with simpler phones in mind. Free, open source, no ads, no account and no internet needed.

Planned additions include other languages, a year recap, widgets and an equalizer.

## Screens

| Library | Now playing | Queue | Settings |
| --- | --- | --- | --- |
| ![Library](docs/imagens/biblioteca.png) | ![Player](docs/imagens/player.png) | ![Queue](docs/imagens/fila.png) | ![Settings](docs/imagens/configuracoes.png) |

## Download

The APK is on the [releases page](../../releases). After installing, just allow access to your music and pick the folders. Requires Android 5.1 or newer.

The songs need to be on the device, as the app does not download them. The interface is in Portuguese.

### How to install

This Android warning is common for apps from outside the Play Store. Nogaudio is safe and open source. Do not download it from anywhere other than the official repository.

1. Download the APK from the [releases page](../../releases), under **Assets**.
2. Open the file. If Android asks, allow your browser to install apps.
3. On the **Play Protect** warning, tap **Verificar app** (scan app, recommended) and wait. To skip it, tap **Mais detalhes** (more details) and then **Instalar sem análise** (install without scanning).
4. Open the app and allow access to your music.

| Recommended: scan app | Or: more details | Then: install without scanning |
| --- | --- | --- |
| <img src="docs/imagens/instalar-verificar.png" alt="Scan app button" width="220"> | <img src="docs/imagens/instalar-1.png" alt="More details button" width="220"> | <img src="docs/imagens/instalar-2.png" alt="Install without scanning option" width="220"> |

## Building

The APK is built by GitHub Actions, in the "Gerar APK" workflow. To sign with your own key, set the `NOGAUDIO_KEYSTORE` (base64, alias `nogaudio`) and `NOGAUDIO_KEYSTORE_PASSWORD` secrets.

## Contact

Bugs and ideas are welcome in the [issues](../../issues).

## License

[GPL-3.0](LICENSE), Kleber A. A personal project, made in spare time.

Uses [Capacitor](https://github.com/ionic-team/capacitor) (MIT), [Material Icons](https://github.com/google/material-design-icons) and AndroidX (Apache 2.0).
