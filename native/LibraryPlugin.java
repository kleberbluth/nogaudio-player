package app.nogaudio;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.ContentValues;
import android.content.ClipData;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.ContentObserver;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaMetadataRetriever;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.Window;

import androidx.activity.result.ActivityResult;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

@CapacitorPlugin(
    name = "Library",
    permissions = {
        @Permission(alias = "audio33", strings = { "android.permission.READ_MEDIA_AUDIO" }),
        @Permission(alias = "audioOld", strings = { "android.permission.READ_EXTERNAL_STORAGE" }),
        @Permission(alias = "notif", strings = { "android.permission.POST_NOTIFICATIONS" })
    }
)
public class LibraryPlugin extends Plugin {

    private static final String CH = "playback";
    private static LibraryPlugin instance;
    private static float insTop;
    private static float insBottom;
    private static float insKb;

    private final Handler h = new Handler(Looper.getMainLooper());
    private final List<String> queue = new ArrayList<>();
    private MediaPlayer mp;
    private AudioManager am;
    private int index = 0;
    private int repeat = 0;
    private boolean prepared = false;
    private boolean wantPlay = false;
    private boolean resumeOnGain = false;
    private boolean sleepEndOfTrack = false;
    private int errorStreak = 0;
    private float vol = 1f;
    private int fadeMs = 0;
    private boolean pauseOnUnplug = true;
    private Runnable rampStep;
    private Runnable sleepRunnable;
    private Runnable fadeRunnable;
    private MediaSession session;
    private NotificationManager nm;
    private Bitmap art;
    private final List<String> titles = new ArrayList<>();
    private final List<String> artists = new ArrayList<>();
    private final List<String> albums = new ArrayList<>();
    private String aPlay;
    private String aPause;
    private String aNext;
    private String aPrev;
    private boolean pauseOnMute = false;
    private boolean resumeOnUnmute = false;
    private boolean mutedPause = false;
    private int lastVolume = -1;

    private String audioAlias() {
        return Build.VERSION.SDK_INT >= 33 ? "audio33" : "audioOld";
    }

    @PluginMethod
    public void ensurePermissions(PluginCall call) {
        if (getPermissionState(audioAlias()) != PermissionState.GRANTED) {
            requestPermissionForAlias(audioAlias(), call, "audioDone");
        } else {
            askNotif(call);
        }
    }

    @PermissionCallback
    private void audioDone(PluginCall call) {
        if (getPermissionState(audioAlias()) != PermissionState.GRANTED) {
            JSObject r = new JSObject();
            r.put("granted", false);
            call.resolve(r);
            return;
        }
        askNotif(call);
    }

    private void askNotif(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notif") != PermissionState.GRANTED) {
            requestPermissionForAlias("notif", call, "notifDone");
        } else {
            finishPerms(call);
        }
    }

    @PermissionCallback
    private void notifDone(PluginCall call) {
        finishPerms(call);
    }

    private void finishPerms(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", true);
        call.resolve(r);
    }

    @PluginMethod
    public void scan(final PluginCall call) {
        new Thread(() -> {
            try {
                JSArray arr = new JSArray();
                Uri base = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
                String[] proj = {
                    MediaStore.Audio.Media._ID,
                    MediaStore.Audio.Media.TITLE,
                    MediaStore.Audio.Media.ARTIST,
                    MediaStore.Audio.Media.ALBUM,
                    MediaStore.Audio.Media.DURATION,
                    MediaStore.Audio.Media.DATA,
                    MediaStore.Audio.Media.DATE_ADDED
                };
                Cursor c = getContext().getContentResolver().query(base, proj, null, null, null);
                if (c != null) {
                    try {
                        while (c.moveToNext()) {
                            String path = c.getString(5);
                            if (path == null) continue;
                            int slash = path.lastIndexOf('/');
                            JSObject o = new JSObject();
                            o.put("id", c.getLong(0));
                            o.put("uri", ContentUris.withAppendedId(base, c.getLong(0)).toString());
                            o.put("title", clean(c.getString(1)));
                            o.put("artist", clean(c.getString(2)));
                            o.put("album", clean(c.getString(3)));
                            o.put("duration", c.getLong(4));
                            o.put("path", path);
                            o.put("folder", slash > 0 ? path.substring(0, slash) : "");
                            o.put("added", c.getLong(6));
                            arr.put(o);
                        }
                    } finally {
                        c.close();
                    }
                }
                JSObject res = new JSObject();
                res.put("tracks", arr);
                call.resolve(res);
            } catch (Exception e) {
                call.reject("Falha ao ler a biblioteca: " + e.getMessage());
            }
        }).start();
    }

    private String clean(String s) {
        if (s == null || s.equals("<unknown>")) return "";
        return s;
    }

    private File artDir() {
        File d = new File(getContext().getFilesDir(), "art");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private File artFile(Uri u) {
        Cursor c = null;
        try {
            c = getContext().getContentResolver().query(u, new String[] { MediaStore.Audio.Media.DATA }, null, null, null);
            if (c != null && c.moveToFirst()) {
                String path = c.getString(0);
                if (path != null) return new File(artDir(), Integer.toHexString(path.hashCode()) + "-" + path.length() + ".jpg");
            }
        } catch (Exception ignored) {
        } finally {
            if (c != null) c.close();
        }
        return null;
    }

    private Bitmap customBitmap(Uri u, int size) {
        String[] saved = artDir().list();
        if (saved == null || saved.length == 0) return null;
        File f = artFile(u);
        if (f == null || !f.exists()) return null;
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        BitmapFactory.decodeFile(f.getPath(), o);
        int s = 1;
        while (o.outWidth / (s * 2) >= size && o.outHeight / (s * 2) >= size) s *= 2;
        o.inJustDecodeBounds = false;
        o.inSampleSize = s;
        return BitmapFactory.decodeFile(f.getPath(), o);
    }

    @PluginMethod
    public void wipe(PluginCall call) {
        android.app.ActivityManager manager = (android.app.ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
        if (manager == null || !manager.clearApplicationUserData()) {
            call.reject("Não consegui apagar os dados");
            return;
        }
        call.resolve();
    }

    @PluginMethod
    public void customArt(final PluginCall call) {
        final String uri = call.getString("uri");
        final String data = call.getString("data", "");
        new Thread(() -> {
            try {
                File f = artFile(Uri.parse(uri));
                if (f == null) {
                    call.reject("Música não encontrada");
                    return;
                }
                if (data.isEmpty()) {
                    if (f.exists()) f.delete();
                } else {
                    byte[] bytes = Base64.decode(data.substring(data.indexOf(',') + 1), Base64.DEFAULT);
                    try (FileOutputStream out = new FileOutputStream(f)) {
                        out.write(bytes);
                    }
                }
                h.post(() -> loadMeta());
                call.resolve();
            } catch (Exception e) {
                call.reject("Falha ao salvar a capa: " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void customExport(final PluginCall call) {
        final List<String> paths = readList(call, "paths");
        new Thread(() -> {
            JSObject covers = new JSObject();
            for (String path : paths) {
                File f = new File(artDir(), Integer.toHexString(path.hashCode()) + "-" + path.length() + ".jpg");
                if (!f.exists()) continue;
                try (InputStream in = new FileInputStream(f)) {
                    ByteArrayOutputStream bo = new ByteArrayOutputStream();
                    byte[] buf = new byte[8192];
                    int n;
                    while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                    covers.put(path, "data:image/jpeg;base64," + Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP));
                } catch (IOException ignored) {
                }
            }
            JSObject res = new JSObject();
            res.put("covers", covers);
            call.resolve(res);
        }).start();
    }

    private byte[] payload(PluginCall call) {
        String data = call.getString("data", "");
        return Base64.decode(data.substring(data.indexOf(',') + 1), Base64.DEFAULT);
    }

    @PluginMethod
    public void saveImage(final PluginCall call) {
        if (Build.VERSION.SDK_INT < 29) {
            askWhere(call, "image/jpeg");
            return;
        }
        new Thread(() -> {
            Uri dest = null;
            try {
                ContentValues v = new ContentValues();
                v.put("_display_name", call.getString("name", "capa.jpg"));
                v.put("mime_type", "image/jpeg");
                v.put("relative_path", "Pictures/Nogaudio");
                v.put("is_pending", 1);
                dest = getContext().getContentResolver().insert(MediaStore.Images.Media.getContentUri("external_primary"), v);
                try (OutputStream out = getContext().getContentResolver().openOutputStream(dest)) {
                    out.write(payload(call));
                }
                ContentValues done = new ContentValues();
                done.put("is_pending", 0);
                getContext().getContentResolver().update(dest, done, null, null);
                JSObject res = new JSObject();
                res.put("gallery", true);
                call.resolve(res);
            } catch (Exception e) {
                if (dest != null) getContext().getContentResolver().delete(dest, null, null);
                call.reject("Falha ao salvar a imagem: " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void saveFile(final PluginCall call) {
        askWhere(call, call.getString("mime", "application/octet-stream"));
    }

    private void askWhere(PluginCall call, String mime) {
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(mime);
        i.putExtra(Intent.EXTRA_TITLE, call.getString("name", "nogaudio"));
        startActivityForResult(call, i, "placeChosen");
    }

    @ActivityCallback
    private void placeChosen(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
            JSObject res = new JSObject();
            res.put("cancelled", true);
            call.resolve(res);
            return;
        }
        final Uri dest = data.getData();
        new Thread(() -> {
            try (OutputStream out = getContext().getContentResolver().openOutputStream(dest)) {
                out.write(payload(call));
                call.resolve(new JSObject());
            } catch (Exception e) {
                call.reject("Falha ao salvar o arquivo: " + e.getMessage());
            }
        }).start();
    }

    private Bitmap loadArt(Uri u, int size) {
        Bitmap own = customBitmap(u, size);
        if (own != null) return own;
        MediaMetadataRetriever r = new MediaMetadataRetriever();
        try {
            r.setDataSource(getContext(), u);
            byte[] pic = r.getEmbeddedPicture();
            if (pic == null) return null;
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(pic, 0, pic.length, o);
            int s = 1;
            while (o.outWidth / (s * 2) >= size && o.outHeight / (s * 2) >= size) s *= 2;
            o.inJustDecodeBounds = false;
            o.inSampleSize = s;
            return BitmapFactory.decodeByteArray(pic, 0, pic.length, o);
        } catch (Exception e) {
            return null;
        } finally {
            try {
                r.release();
            } catch (Exception ignored) {
            }
        }
    }

    @PluginMethod
    public void cover(final PluginCall call) {
        final String uri = call.getString("uri");
        final int size = call.getInt("size", 320);
        final int quality = call.getInt("quality", 82);
        new Thread(() -> {
            JSObject res = new JSObject();
            Bitmap b = loadArt(Uri.parse(uri), size);
            if (b != null) {
                ByteArrayOutputStream bo = new ByteArrayOutputStream();
                b.compress(Bitmap.CompressFormat.JPEG, quality, bo);
                res.put("data", "data:image/jpeg;base64," + Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP));
                b.recycle();
            }
            call.resolve(res);
        }).start();
    }

    @Override
    public void load() {
        instance = this;
        Context c = getContext();
        am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CH, "Reprodução", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        c.registerReceiver(noisy, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
        String p = c.getPackageName();
        aPlay = p + ".act.PLAY";
        aPause = p + ".act.PAUSE";
        aNext = p + ".act.NEXT";
        aPrev = p + ".act.PREV";
        IntentFilter f = new IntentFilter();
        f.addAction(aPlay);
        f.addAction(aPause);
        f.addAction(aNext);
        f.addAction(aPrev);
        if (Build.VERSION.SDK_INT >= 33) c.registerReceiver(actions, f, Context.RECEIVER_NOT_EXPORTED);
        else c.registerReceiver(actions, f);
        session = new MediaSession(c, "player");
        session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        session.setCallback(new MediaSession.Callback() {
            @Override
            public void onPlay() {
                doPlayFaded();
            }

            @Override
            public void onPause() {
                pauseFaded();
            }

            @Override
            public void onSkipToNext() {
                skipNext();
            }

            @Override
            public void onSkipToPrevious() {
                skipPrev();
            }

            @Override
            public void onSeekTo(long pos) {
                try {
                    if (mp != null && prepared) mp.seekTo((int) pos);
                } catch (Exception ignored) {
                }
                emitState();
            }
        });
        session.setActive(true);
        lastVolume = am.getStreamVolume(AudioManager.STREAM_MUSIC);
        c.getContentResolver().registerContentObserver(Settings.System.CONTENT_URI, true, volumeObserver);
    }

    private final ContentObserver volumeObserver = new ContentObserver(new Handler(Looper.getMainLooper())) {
        @Override
        public void onChange(boolean selfChange) {
            checkVolume();
        }
    };

    private void checkVolume() {
        int now = am.getStreamVolume(AudioManager.STREAM_MUSIC);
        if (now == lastVolume) return;
        lastVolume = now;
        if (now == 0) {
            if (pauseOnMute && isPlaying()) {
                cancelRamp();
                setVol(1f);
                doPause();
                mutedPause = true;
            }
        } else if (mutedPause) {
            mutedPause = false;
            if (resumeOnUnmute) doPlayFaded();
        }
    }

    @Override
    protected void handleOnDestroy() {
        try {
            getContext().getContentResolver().unregisterContentObserver(volumeObserver);
        } catch (Exception ignored) {
        }
        try {
            getContext().unregisterReceiver(noisy);
            getContext().unregisterReceiver(actions);
        } catch (Exception ignored) {
        }
        h.removeCallbacksAndMessages(null);
        releasePlayer();
        if (am != null) am.abandonAudioFocus(focusListener);
        PlaybackService.hide();
        if (session != null) {
            session.setActive(false);
            session.release();
        }
        if (nm != null) nm.cancel(PlaybackService.ID);
        if (instance == this) instance = null;
    }

    public static void setInsets(float top, float bottom, float kb) {
        insTop = top;
        insBottom = bottom;
        insKb = kb;
        if (instance != null) instance.notifyListeners("insets", insetsObj());
    }

    private static JSObject insetsObj() {
        JSObject o = new JSObject();
        o.put("top", (double) insTop);
        o.put("bottom", (double) insBottom);
        o.put("kb", (double) insKb);
        return o;
    }

    @PluginMethod
    public void getInsets(PluginCall call) {
        call.resolve(insetsObj());
    }

    private final BroadcastReceiver actions = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            String a = intent.getAction();
            if (a == null) return;
            if (a.equals(aPlay)) doPlayFaded();
            else if (a.equals(aPause)) pauseFaded();
            else if (a.equals(aNext)) skipNext();
            else if (a.equals(aPrev)) skipPrev();
        }
    };

    private PendingIntent act(String a) {
        Intent i = new Intent(a).setPackage(getContext().getPackageName());
        return PendingIntent.getBroadcast(getContext(), 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private String at(List<String> l) {
        return index >= 0 && index < l.size() ? l.get(index) : "";
    }

    private Notification buildNotification(boolean playing) {
        Context c = getContext();
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_note)
            .setContentTitle(at(titles))
            .setContentText(at(artists))
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setOngoing(playing)
            .setVisibility(Notification.VISIBILITY_PUBLIC);
        if (art != null) b.setLargeIcon(art);
        Intent launch = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (launch != null) {
            b.setContentIntent(PendingIntent.getActivity(c, 0, launch, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        }
        b.addAction(android.R.drawable.ic_media_previous, "Anterior", act(aPrev));
        if (playing) b.addAction(android.R.drawable.ic_media_pause, "Pausar", act(aPause));
        else b.addAction(android.R.drawable.ic_media_play, "Tocar", act(aPlay));
        b.addAction(android.R.drawable.ic_media_next, "Próxima", act(aNext));
        b.setStyle(new Notification.MediaStyle()
            .setMediaSession(session.getSessionToken())
            .setShowActionsInCompactView(0, 1, 2));
        return b.build();
    }

    private void syncMedia() {
        if (session == null || queue.isEmpty()) return;
        boolean pl = isPlaying();
        long pos = 0;
        try {
            if (mp != null && prepared) pos = mp.getCurrentPosition();
        } catch (Exception ignored) {
        }
        PlaybackState.Builder pb = new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE
                | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_SEEK_TO)
            .setState(pl ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, pos, pl ? 1f : 0f);
        session.setPlaybackState(pb.build());
        try {
            PlaybackService.show(getContext(), buildNotification(pl));
        } catch (Exception ignored) {
        }
    }

    private MediaMetadata.Builder metaBuilder() {
        long dur = 0;
        try {
            if (mp != null && prepared) dur = mp.getDuration();
        } catch (Exception ignored) {
        }
        MediaMetadata.Builder mb = new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, at(titles))
            .putString(MediaMetadata.METADATA_KEY_ARTIST, at(artists))
            .putString(MediaMetadata.METADATA_KEY_ALBUM, at(albums))
            .putLong(MediaMetadata.METADATA_KEY_DURATION, dur);
        if (art != null) mb.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art);
        return mb;
    }

    private void loadMeta() {
        if (session == null || queue.isEmpty() || index >= queue.size()) return;
        final int i = index;
        final String uri = queue.get(i);
        art = null;
        session.setMetadata(metaBuilder().build());
        new Thread(() -> {
            final Bitmap b = loadArt(Uri.parse(uri), 512);
            h.post(() -> {
                if (index == i && session != null) {
                    art = b;
                    session.setMetadata(metaBuilder().build());
                    syncMedia();
                }
            });
        }).start();
    }

    private final BroadcastReceiver noisy = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (pauseOnUnplug) doPause();
        }
    };

    private final AudioManager.OnAudioFocusChangeListener focusListener = change -> {
        if (change == AudioManager.AUDIOFOCUS_LOSS) {
            resumeOnGain = false;
            doPause();
        } else if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
            resumeOnGain = isPlaying();
            doPause();
        } else if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
            setVol(0.3f);
        } else if (change == AudioManager.AUDIOFOCUS_GAIN) {
            setVol(1f);
            if (resumeOnGain) {
                resumeOnGain = false;
                doPlay();
            }
        }
    };

    private void setVol(float v) {
        vol = v;
        try {
            if (mp != null) mp.setVolume(v, v);
        } catch (Exception ignored) {
        }
    }

    private boolean isPlaying() {
        try {
            return mp != null && prepared && mp.isPlaying();
        } catch (Exception e) {
            return false;
        }
    }

    private JSObject stateObj() {
        JSObject o = new JSObject();
        int pos = 0;
        int dur = 0;
        try {
            if (mp != null && prepared) {
                pos = mp.getCurrentPosition();
                dur = mp.getDuration();
            }
        } catch (Exception ignored) {
        }
        o.put("playing", isPlaying());
        o.put("position", pos);
        o.put("duration", dur);
        o.put("index", index);
        return o;
    }

    private void emitState() {
        notifyListeners("state", stateObj());
        syncMedia();
    }

    private void releasePlayer() {
        prepared = false;
        if (mp != null) {
            try {
                mp.release();
            } catch (Exception ignored) {
            }
            mp = null;
        }
    }

    private void load(int i, boolean play, int startMs) {
        if (queue.isEmpty()) return;
        if (i < 0 || i >= queue.size()) i = 0;
        index = i;
        wantPlay = play;
        releasePlayer();
        final int start = startMs;
        mp = new MediaPlayer();
        try {
            mp.setAudioAttributes(new AudioAttributes.Builder()
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .build());
            mp.setWakeMode(getContext(), PowerManager.PARTIAL_WAKE_LOCK);
            mp.setLooping(repeat == 2);
            mp.setVolume(vol, vol);
            mp.setDataSource(getContext(), Uri.parse(queue.get(i)));
            mp.setOnPreparedListener(p -> {
                prepared = true;
                errorStreak = 0;
                if (start > 0) p.seekTo(start);
                loadMeta();
                if (wantPlay) doPlay();
                emitState();
            });
            mp.setOnCompletionListener(p -> onComplete());
            mp.setOnErrorListener((p, what, extra) -> {
                onTrackError();
                return true;
            });
            mp.prepareAsync();
        } catch (Exception e) {
            onTrackError();
            return;
        }
        JSObject o = new JSObject();
        o.put("index", index);
        notifyListeners("trackChanged", o);
    }

    private void onTrackError() {
        errorStreak++;
        if (errorStreak > queue.size() || queue.isEmpty()) {
            wantPlay = false;
            releasePlayer();
            emitState();
            return;
        }
        if (index + 1 < queue.size()) {
            load(index + 1, wantPlay, 0);
        } else {
            wantPlay = false;
            releasePlayer();
            emitState();
        }
    }

    private void onComplete() {
        if (sleepEndOfTrack) {
            sleepEndOfTrack = false;
            int next = index + 1 < queue.size() ? index + 1 : (repeat == 1 ? 0 : index);
            load(next, false, 0);
            notifyListeners("sleep", new JSObject());
            return;
        }
        if (index + 1 < queue.size()) {
            load(index + 1, true, 0);
        } else if (repeat == 1) {
            load(0, true, 0);
        } else {
            wantPlay = false;
            emitState();
        }
    }

    private void doPlay() {
        if (mp == null) return;
        mutedPause = false;
        if (!prepared) {
            wantPlay = true;
            return;
        }
        try {
            am.requestAudioFocus(focusListener, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
            mp.setVolume(vol, vol);
            mp.start();
        } catch (Exception ignored) {
        }
        emitState();
    }

    private void doPause() {
        wantPlay = false;
        try {
            if (mp != null && prepared && mp.isPlaying()) mp.pause();
        } catch (Exception ignored) {
        }
        emitState();
    }

    private List<String> readList(PluginCall call, String key) {
        List<String> l = new ArrayList<>();
        JSArray a = call.getArray(key);
        if (a != null) {
            for (int i = 0; i < a.length(); i++) l.add(a.optString(i));
        }
        return l;
    }

    private void storeMeta(PluginCall call) {
        titles.clear();
        titles.addAll(readList(call, "titles"));
        artists.clear();
        artists.addAll(readList(call, "artists"));
        albums.clear();
        albums.addAll(readList(call, "albums"));
    }

    @PluginMethod
    public void setQueue(final PluginCall call) {
        final List<String> l = readList(call, "uris");
        storeMeta(call);
        final int idx = call.getInt("index", 0);
        final boolean play = call.getBoolean("play", true);
        final int pos = call.getInt("position", 0);
        h.post(() -> {
            queue.clear();
            queue.addAll(l);
            errorStreak = 0;
            load(idx, play, pos);
            call.resolve();
        });
    }

    @PluginMethod
    public void updateQueue(final PluginCall call) {
        final List<String> l = readList(call, "uris");
        storeMeta(call);
        final int idx = call.getInt("index", 0);
        h.post(() -> {
            queue.clear();
            queue.addAll(l);
            index = Math.max(0, Math.min(idx, queue.size() - 1));
            if (session != null && !queue.isEmpty()) {
                session.setMetadata(metaBuilder().build());
                syncMedia();
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void stop(final PluginCall call) {
        h.post(() -> {
            mutedPause = false;
            wantPlay = false;
            releasePlayer();
            queue.clear();
            index = 0;
            art = null;
            if (am != null) am.abandonAudioFocus(focusListener);
            PlaybackService.hide();
            if (nm != null) nm.cancel(PlaybackService.ID);
            call.resolve();
        });
    }

    @PluginMethod
    public void play(final PluginCall call) {
        h.post(() -> {
            doPlayFaded();
            call.resolve();
        });
    }

    @PluginMethod
    public void pause(final PluginCall call) {
        h.post(() -> {
            pauseFaded();
            call.resolve();
        });
    }

    @PluginMethod
    public void toggle(final PluginCall call) {
        h.post(() -> {
            if (isPlaying()) pauseFaded();
            else doPlayFaded();
            call.resolve();
        });
    }

    private void skipNext() {
        if (queue.isEmpty()) return;
        if (index + 1 < queue.size()) load(index + 1, true, 0);
        else if (repeat == 1) load(0, true, 0);
    }

    private void skipPrev() {
        if (queue.isEmpty()) return;
        int pos = 0;
        try {
            if (mp != null && prepared) pos = mp.getCurrentPosition();
        } catch (Exception ignored) {
        }
        boolean was = isPlaying() || wantPlay;
        if (pos > 3000 || (index == 0 && repeat != 1)) {
            try {
                if (mp != null && prepared) mp.seekTo(0);
            } catch (Exception ignored) {
            }
            emitState();
        } else {
            load(index > 0 ? index - 1 : queue.size() - 1, was, 0);
        }
    }

    @PluginMethod
    public void next(final PluginCall call) {
        h.post(() -> {
            skipNext();
            call.resolve();
        });
    }

    @PluginMethod
    public void prev(final PluginCall call) {
        h.post(() -> {
            skipPrev();
            call.resolve();
        });
    }

    @PluginMethod
    public void jump(final PluginCall call) {
        final int idx = call.getInt("index", 0);
        h.post(() -> {
            load(idx, true, 0);
            call.resolve();
        });
    }

    @PluginMethod
    public void seek(final PluginCall call) {
        final int pos = call.getInt("position", 0);
        h.post(() -> {
            try {
                if (mp != null && prepared) mp.seekTo(pos);
            } catch (Exception ignored) {
            }
            emitState();
            call.resolve();
        });
    }

    @PluginMethod
    public void setRepeat(final PluginCall call) {
        final int mode = call.getInt("mode", 0);
        h.post(() -> {
            repeat = mode;
            try {
                if (mp != null) mp.setLooping(repeat == 2);
            } catch (Exception ignored) {
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void getState(final PluginCall call) {
        h.post(() -> call.resolve(stateObj()));
    }

    @PluginMethod
    public void share(final PluginCall call) {
        final String uri = call.getString("uri");
        final String title = call.getString("title", "Compartilhar música");
        final String mime = call.getString("mime", "application/octet-stream");
        getActivity().runOnUiThread(() -> {
            try {
                Uri u = Uri.parse(uri);
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType(mime);
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.setClipData(ClipData.newRawUri("", u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().startActivity(Intent.createChooser(i, title));
                call.resolve();
            } catch (Exception e) {
                call.reject("Falha ao compartilhar: " + e.getMessage());
            }
        });
    }

    private void cancelRamp() {
        if (rampStep != null) {
            h.removeCallbacks(rampStep);
            rampStep = null;
        }
    }

    private void ramp(final float from, final float to, final int ms, final Runnable done) {
        cancelRamp();
        final long t0 = System.currentTimeMillis();
        rampStep = new Runnable() {
            @Override
            public void run() {
                float k = Math.min(1f, (System.currentTimeMillis() - t0) / (float) Math.max(1, ms));
                setVol(from + (to - from) * k);
                if (k < 1f) {
                    h.postDelayed(this, 40);
                } else {
                    rampStep = null;
                    if (done != null) done.run();
                }
            }
        };
        h.post(rampStep);
    }

    private void doPlayFaded() {
        cancelRamp();
        if (fadeMs > 0 && mp != null && prepared && !isPlaying()) {
            vol = 0f;
            doPlay();
            ramp(0f, 1f, fadeMs, null);
        } else {
            setVol(1f);
            doPlay();
        }
    }

    private void pauseFaded() {
        cancelRamp();
        if (fadeMs > 0 && isPlaying()) {
            ramp(vol, 0f, fadeMs, () -> {
                doPause();
                setVol(1f);
            });
        } else {
            setVol(1f);
            doPause();
        }
    }

    @PluginMethod
    public void setOptions(final PluginCall call) {
        final int f = call.getInt("fadeMs", 0);
        final boolean u = call.getBoolean("unplug", true);
        final boolean pm = call.getBoolean("pauseMute", false);
        final boolean rm = call.getBoolean("resumeMute", false);
        h.post(() -> {
            fadeMs = f;
            pauseOnUnplug = u;
            pauseOnMute = pm;
            resumeOnUnmute = rm;
            if (!pm) mutedPause = false;
            call.resolve();
        });
    }

    @PluginMethod
    public void setBars(final PluginCall call) {
        final boolean light = call.getBoolean("light", false);
        getActivity().runOnUiThread(() -> {
            try {
                Window w = getActivity().getWindow();
                WindowInsetsControllerCompat ctl = WindowCompat.getInsetsController(w, w.getDecorView());
                ctl.setAppearanceLightStatusBars(light);
                ctl.setAppearanceLightNavigationBars(light);
                call.resolve();
            } catch (Exception e) {
                call.reject("Falha ao ajustar as barras: " + e.getMessage());
            }
        });
    }

    @PluginMethod
    public void setSleep(final PluginCall call) {
        final int minutes = call.getInt("minutes", 0);
        h.post(() -> {
            if (sleepRunnable != null) h.removeCallbacks(sleepRunnable);
            if (fadeRunnable != null) h.removeCallbacks(fadeRunnable);
            sleepRunnable = null;
            fadeRunnable = null;
            setVol(1f);
            sleepEndOfTrack = minutes < 0;
            long endAt = 0;
            if (minutes > 0) {
                endAt = System.currentTimeMillis() + minutes * 60000L;
                sleepRunnable = this::startFade;
                h.postDelayed(sleepRunnable, minutes * 60000L);
            }
            JSObject r = new JSObject();
            r.put("endAt", endAt);
            call.resolve(r);
        });
    }

    private void startFade() {
        final int[] step = { 0 };
        fadeRunnable = new Runnable() {
            @Override
            public void run() {
                step[0]++;
                if (step[0] > 8) {
                    doPause();
                    setVol(1f);
                    sleepRunnable = null;
                    fadeRunnable = null;
                    notifyListeners("sleep", new JSObject());
                    return;
                }
                setVol(1f - step[0] / 8f);
                h.postDelayed(this, 400);
            }
        };
        h.post(fadeRunnable);
    }
}
