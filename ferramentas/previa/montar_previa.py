import pathlib

aqui = pathlib.Path(__file__).resolve().parent
www = aqui.parent.parent / "www"
css = (www / "style.css").read_text()
app = (www / "app.js").read_text()
html = (www / "index.html").read_text()
mock = (aqui / "mock.js").read_text()
body = html.split("<body>\n", 1)[1].split('<script src="app.js"></script>', 1)[0]
extra = "\n@media (min-width:600px){\n  body{background:#050505}\n  #app{left:50%;right:auto;width:430px;transform:translateX(-50%);box-shadow:0 0 0 1px #222}\n}\n"
out = (
    '<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="UTF-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    '<title>Nogaudio (prévia)</title>\n'
    '<meta name="claude:search" content="Prévia interativa de um player de música para celular, com tema escuro e minimalista no estilo do YT Music e do Spotify. Tem biblioteca com artistas e álbuns, playlists, escolha de pastas, fila, timer de sono, configurações e tela de tocando agora com capa grande. Usa músicas de exemplo, sem áudio de verdade.">\n'
    '<style>\n' + css + extra + '</style>\n</head>\n<body>\n' + body +
    '<script>' + mock + '</script>\n<script>\n' + app + '\n</script>\n</body>\n</html>\n'
)
saida = aqui / "previa-player.html"
saida.write_text(out)
print(saida, len(out))
