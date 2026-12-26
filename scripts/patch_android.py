import pathlib
import re
import shutil

base = pathlib.Path("android/app/src/main")

man = base / "AndroidManifest.xml"
t = man.read_text()
perms = """
    <uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
"""
service = """
        <service
            android:name=".PlaybackService"
            android:exported="false"
            android:foregroundServiceType="mediaPlayback" />
"""
assert "<!-- Permissions -->" in t
assert "</application>" in t
t = t.replace("<!-- Permissions -->", "<!-- Permissions -->" + perms, 1)
t = t.replace("</application>", service + "    </application>", 1)
man.write_text(t)

pkg = base / "java" / "app" / "nogaudio"
assert pkg.exists(), str(list((base / "java").rglob("MainActivity.java")))
shutil.copy("native/LibraryPlugin.java", pkg / "LibraryPlugin.java")
shutil.copy("native/PlaybackService.java", pkg / "PlaybackService.java")
(pkg / "MainActivity.java").write_text("""package app.nogaudio;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LibraryPlugin.class);
        super.onCreate(savedInstanceState);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
        getBridge().getWebView().getSettings().setTextZoom(100);
        View root = getWindow().getDecorView();
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            float d = getResources().getDisplayMetrics().density;
            LibraryPlugin.setInsets(bars.top / d, bars.bottom / d, ime.bottom / d);
            return insets;
        });
        ViewCompat.requestApplyInsets(root);
    }
}
""")

sty = base / "res" / "values" / "styles.xml"
s = sty.read_text()
marker = '<item name="android:background">@null</item>'
assert marker in s, "styles.xml diferente do esperado"
extra = marker + """
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowLightStatusBar">false</item>"""
sty.write_text(s.replace(marker, extra, 1))

drawable = base / "res" / "drawable"
drawable.mkdir(parents=True, exist_ok=True)
(drawable / "ic_stat_note.xml").write_text("""<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M12,3v10.55c-0.59,-0.34 -1.27,-0.55 -2,-0.55 -2.21,0 -4,1.79 -4,4s1.79,4 4,4 4,-1.79 4,-4V7h4V3h-6z" />
</vector>
""")

g = pathlib.Path("android/app/build.gradle")
b = g.read_text()
sign = """android {
    signingConfigs {
        release {
            def chave = System.getenv("NOGAUDIO_KEYSTORE_FILE")
            if (chave) {
                storeFile file(chave)
                storePassword System.getenv("NOGAUDIO_KEYSTORE_PASSWORD")
                keyAlias "nogaudio"
                keyPassword System.getenv("NOGAUDIO_KEYSTORE_PASSWORD")
            }
        }
    }
    lint {
        checkReleaseBuilds false
    }"""
assert "android {" in b
b = b.replace("android {", sign, 1)

version = re.search(r"const VERSION = '([0-9.]+)'", pathlib.Path("www/app.js").read_text()).group(1)
major, minor, fix = (int(x) for x in (version + ".0.0").split(".")[:3])
b, n1 = re.subn(r"versionCode \d+", "versionCode %d" % (20000 + major * 10000 + minor * 100 + fix), b)
b, n2 = re.subn(r'versionName "[^"]*"', 'versionName "%s"' % version, b)
assert n1 == 1 and n2 == 1

assert "buildTypes {" in b and "release {" in b.split("buildTypes {")[1]
head, tail = b.split("buildTypes {", 1)
tail = tail.replace("release {", """release {
            if (System.getenv("NOGAUDIO_KEYSTORE_FILE")) signingConfig signingConfigs.release""", 1)
g.write_text(head + "buildTypes {" + tail)

icon = pathlib.Path("icon")
if icon.exists():
    for src in icon.rglob("*"):
        if src.is_file():
            dst = base / "res" / src.relative_to(icon)
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(src, dst)
print("ajustes aplicados")
