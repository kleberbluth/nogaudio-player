package app.nogaudio;

import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

public class PlaybackService extends Service {
    static final int ID = 4107;
    static PlaybackService instance;
    static Notification pending;
    static boolean stopRequested;

    static void show(Context c, Notification n) {
        pending = n;
        stopRequested = false;
        if (instance != null) {
            instance.go(n);
        } else {
            Intent i = new Intent(c, PlaybackService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
            else c.startService(i);
        }
    }

    static void hide() {
        stopRequested = true;
        if (instance != null) instance.finish();
    }

    private void go(Notification n) {
        if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(ID, n);
    }

    private void finish() {
        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (pending != null) go(pending);
        if (stopRequested || pending == null) finish();
        return START_NOT_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        finish();
    }

    @Override
    public void onDestroy() {
        instance = null;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
