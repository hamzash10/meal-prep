package io.github.hamzash10.mealprep;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

import org.json.JSONObject;

import java.util.Arrays;
import java.util.Locale;

/** Rings when a clock is through and the page is not in front, and shows what still counts. */
public final class Bell extends BroadcastReceiver {
    private static final String RING = "bell", WAIT = "wait";

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction(), k = i.getData() == null ? null : i.getData().getSchemeSpecificPart();
        if (a == null || k == null) return;
        if (a.equals("ring")) {
            boolean front = MainActivity.front;   // he is looking at the page: it rings by itself and shows its card
            JSONObject o = Clocks.over(c, k, front);
            if (o == null) return;
            hide(c, k);
            if (!front) { ring(c, k, o, true); Clocks.calm(c, k); }
        } else if (a.equals("calm")) {
            for (JSONObject o : Clocks.ringing(c)) if (k.equals(o.optString("k"))) ring(c, k, o, false);
            AlarmActivity.calm();
        } else if (a.equals("quiet")) {
            Clocks.quiet(c, k);
            AlarmActivity.look();
        } else if (a.equals("two")) {
            Clocks.two(c, k);
            AlarmActivity.look();
        }
    }

    static NotificationManager notes(Context c) { return c.getSystemService(NotificationManager.class); }

    static void channels(Context c) {
        NotificationChannel b = new NotificationChannel(RING, c.getString(R.string.ch_bell), NotificationManager.IMPORTANCE_HIGH);
        b.setDescription(c.getString(R.string.ch_bell_d));
        b.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        b.enableVibration(true);
        b.setVibrationPattern(new long[]{0, 260, 110, 260, 110, 260, 1400});
        // on the loudness of the alarm clock, not of music or messages
        b.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/raw/bell"),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        NotificationChannel w = new NotificationChannel(WAIT, c.getString(R.string.ch_wait), NotificationManager.IMPORTANCE_LOW);
        w.setDescription(c.getString(R.string.ch_wait_d));
        w.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        w.setShowBadge(false);
        notes(c).createNotificationChannels(Arrays.asList(b, w));
    }

    static int colour(JSONObject o, String k, int or) {
        try { return Color.parseColor(o.optString(k)); } catch (RuntimeException e) { return or; }
    }

    private static Notification.Builder note(Context c, String k, JSONObject o, String ch, String title) {
        channels(c);
        Notification.Builder b = new Notification.Builder(c, ch).setSmallIcon(R.drawable.ic_bell).setColor(colour(o, "c", 0xFFB23712))
                .setContentTitle(title).setContentText(o.optString("d")).setWhen(o.optLong("at")).setShowWhen(true).setUsesChronometer(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(true).setContentIntent(MainActivity.open(c, k));
        Icon p = Pics.icon(c, o.optString("p"));
        if (p != null) b.setLargeIcon(p);
        return b;
    }

    private static void ring(Context c, String k, JSONObject o, boolean loud) {
        String t = o.optString("t");
        Notification.Builder b = note(c, k, o, RING, t.isEmpty() ? c.getString(R.string.over) : t).setCategory(Notification.CATEGORY_ALARM).setAutoCancel(true)
                .setDeleteIntent(Clocks.fire(c, k, "quiet")).setTimeoutAfter(20 * 60000L)
                .addAction(new Notification.Action.Builder((Icon) null, c.getString(R.string.ok), Clocks.fire(c, k, "quiet")).build())
                .addAction(new Notification.Action.Builder((Icon) null, c.getString(R.string.two), Clocks.fire(c, k, "two")).build());
        if (loud) b.setFullScreenIntent(AlarmActivity.open(c, k), true); else b.setOnlyAlertOnce(true);
        Notification n = b.build();
        if (loud) n.flags |= Notification.FLAG_INSISTENT;   // until he answers
        notes(c).notify(k, 1, n);
    }

    static void count(Context c, String k, JSONObject o) {
        long left = o == null ? 0 : o.optLong("at") - System.currentTimeMillis();
        if (left < 1000) return;
        notes(c).notify(k, 2, note(c, k, o, WAIT, o.optString("n")).setChronometerCountDown(true).setOnlyAlertOnce(true).setTimeoutAfter(left)
                .setCategory(Build.VERSION.SDK_INT >= 31 ? Notification.CATEGORY_STOPWATCH : Notification.CATEGORY_PROGRESS)
                .setSortKey(String.format(Locale.ROOT, "%015d", o.optLong("at"))).build());
    }

    static void hide(Context c, String k) { notes(c).cancel(k, 2); }

    static void clear(Context c, String k) { notes(c).cancel(k, 1); }
}
