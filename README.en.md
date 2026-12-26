<p align="center">
  <img src="docs/imagens/banner.png" alt="Nogaudio" width="100%">
</p>

<p align="center">
  <a href="README.md">Português</a> · English
</p>

# Nogaudio

A free, open source music player for Android, for people who got tired of paying for streaming and started downloading their own music.

The idea is to have the comfort of the big streaming apps, with the look and the way of using things you already know, without the bad parts: no ads, no monthly fee, no account, no tracking and no internet needed.

It adapts to you, not the other way around. From theme and colors to the player screen, from the mini player to the bottom bar, from lists to gestures, you can keep it quiet or change nearly the whole app.

There is plenty more on the way, such as other languages, a year-end recap you can share, more customization, widgets and an equalizer.

Nogaudio does not download music, it plays what is on your phone. The interface is in Portuguese for now.

## Screenshots

| Library | Now playing | Queue | Settings |
| --- | --- | --- | --- |
| ![Library](docs/imagens/biblioteca.png) | ![Player](docs/imagens/player.png) | ![Queue](docs/imagens/fila.png) | ![Settings](docs/imagens/configuracoes.png) |

## Download

Download `Nogaudio.apk` from the [releases page](../../releases) and open it on your phone. Allow the installation if Android asks, then grant access to your music and pick the folders.

Requires Android 5.1 or newer. So far it has been tested on Android 13.

## Build

The APK is built by GitHub Actions, so no Android Studio is needed: fork, open the Actions tab, run "Gerar APK" and download the artifact. To sign it with your own key, add the `NOGAUDIO_KEYSTORE` (base64, alias `nogaudio`) and `NOGAUDIO_KEYSTORE_PASSWORD` secrets. Without them it is a debug build.

The interface lives in `www`, the Java code in `native` and the Android project tweaks in `scripts`.

## Contact

Found a bug or have an idea? Open an [issue](../../issues).

## License

[GPL-3.0](LICENSE), Kleber A., 2026. Uses [Capacitor](https://github.com/ionic-team/capacitor) (MIT), [Material Icons](https://github.com/google/material-design-icons) and AndroidX (Apache 2.0).
