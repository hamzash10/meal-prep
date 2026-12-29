package io.github.hamzash10.mealprep;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

/**
 * The clocks of the kitchen as the page gave them. They are kept here, so they ring when the page, the app or the screen is off.
 * run:  what still counts, {k: {at, t, d, n, g, m, c, p}}: k dish and step, at the minute it is through, t and d what to say then,
 *       n its name while it counts, g m c the colours of the dish, p its picture
 * rang: what was through while the page was not in front, with heard: he has answered it
 * news: what he did outside of the page, {k: {end, n}}: n times two minutes more. The page takes it before it gives new clocks
 */
final class Clocks {
    private static final String RUN = "run", RANG = "rang", NEWS = "news";
    private static final long DAY = 86400000L;

    private Clocks() { }

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("clocks", Context.MODE_PRIVATE); }

    private static JSONObject get(Context c, String n) {
        try { return new JSONObject(prefs(c).getString(n, "{}")); } catch (JSONException e) { return new JSONObject(); }
    }

    private static void put(Context c, String n, JSONObject o) { prefs(c).edit().putString(n, o.toString()).commit(); }

    private static void set(JSONObject o, String k, Object v) { try { o.put(k, v); } catch (JSONException e) { throw new IllegalStateException(e); } }

    private static List<String> keys(JSONObject o) {
        List<String> l = new ArrayList<>();
        for (Iterator<String> i = o.keys(); i.hasNext(); ) l.add(i.next());
        return l;
    }

    /** All that counts now. What is not among it any more does not ring. */
    static synchronized void take(Context c, String json) {
        if (get(c, NEWS).length() > 0) return;   // the page does not know yet what he added
        JSONArray in;
        try { in = new JSONArray(json); } catch (JSONException e) { return; }
        long t = System.currentTimeMillis();
        JSONObject was = get(c, RUN), run = new JSONObject(), rang = get(c, RANG);
        for (int i = 0; i < in.length(); i++) {
            JSONObject o = in.optJSONObject(i);
            if (o == null || o.optString("k").isEmpty() || o.optLong("at") <= t) continue;
            String k = o.optString("k");
            JSONObject w = was.optJSONObject(k);
            set(run, k, o);
            rang.remove(k);
            if (w == null || w.optLong("at") != o.optLong("at")) plan(c, k, o.optLong("at"));
        }
        put(c, RUN, run);
        for (String k : keys(was)) if (!run.has(k)) { alarms(c).cancel(fire(c, k, "ring")); Bell.hide(c, k); }
        for (String k : keys(rang)) if (rang.optJSONObject(k) == null || rang.optJSONObject(k).optLong("at") < t - DAY) rang.remove(k);
        put(c, RANG, rang);
    }

    /** The time of k is through. Null if there is nothing to ring for: he stopped it or added to it since. */
    static synchronized JSONObject over(Context c, String k, boolean front) {
        JSONObject run = get(c, RUN), o = run.optJSONObject(k);
        if (o == null || o.optLong("at") > System.currentTimeMillis() + 1500) return null;
        run.remove(k);
        put(c, RUN, run);
        if (!front) {
            JSONObject rang = get(c, RANG);
            set(rang, k, o);
            put(c, RANG, rang);
        }
        return o;
    }

    /** What rings and has not been answered, the last one first. */
    static synchronized List<JSONObject> ringing(Context c) {
        List<JSONObject> l = new ArrayList<>();
        JSONObject rang = get(c, RANG);
        for (String k : keys(rang)) {
            JSONObject o = rang.optJSONObject(k);
            if (o != null && !o.optBoolean("heard") && o.optLong("at") > System.currentTimeMillis() - DAY) l.add(o);
        }
        Collections.sort(l, (a, b) -> Long.compare(b.optLong("at"), a.optLong("at")));
        return l;
    }

    static synchronized boolean heard(Context c, String k) {
        JSONObject o = get(c, RANG).optJSONObject(k);
        return o != null && o.optBoolean("heard");
    }

    /** He has answered: k, or all of them. */
    static synchronized void quiet(Context c, String only) {
        JSONObject rang = get(c, RANG);
        boolean any = false;
        for (String k : keys(rang)) {
            JSONObject o = rang.optJSONObject(k);
            if (o == null || only != null && !only.equals(k)) continue;
            alarms(c).cancel(fire(c, k, "calm"));
            Bell.clear(c, k);
            if (!o.optBoolean("heard")) { set(o, "heard", true); any = true; }
        }
        if (any) put(c, RANG, rang);
    }

    /** Not done yet: two minutes more. */
    static synchronized void two(Context c, String k) {
        JSONObject rang = get(c, RANG), o = rang.optJSONObject(k), run, news, x;
        if (o == null) return;
        long end = System.currentTimeMillis() + 120000;
        rang.remove(k);
        put(c, RANG, rang);
        alarms(c).cancel(fire(c, k, "calm"));
        Bell.clear(c, k);
        o.remove("heard");
        set(o, "at", end);
        run = get(c, RUN);
        set(run, k, o);
        put(c, RUN, run);
        news = get(c, NEWS);
        x = news.optJSONObject(k);
        if (x == null) x = new JSONObject();
        set(x, "end", end);
        set(x, "n", x.optInt("n") + 1);
        set(news, k, x);
        put(c, NEWS, news);
        plan(c, k, end);
        if (!MainActivity.front) Bell.count(c, k, o);
    }

    /** What he did outside, told once. */
    static synchronized String news(Context c) {
        JSONObject n = get(c, NEWS);
        if (n.length() == 0) return "";
        prefs(c).edit().remove(NEWS).commit();
        return n.toString();
    }

    /** He leaves the app: the time that is left stands among the notifications; back in the app it goes. */
    static synchronized void outside(Context c, boolean out) {
        JSONObject run = get(c, RUN);
        for (String k : keys(run)) if (out) Bell.count(c, k, run.optJSONObject(k)); else Bell.hide(c, k);
    }

    /** The phone was off, or the app has a new version. */
    static synchronized void again(Context c) {
        JSONObject run = get(c, RUN);
        for (String k : keys(run)) {
            long at = run.optJSONObject(k).optLong("at");
            if (at > System.currentTimeMillis()) { plan(c, k, at); if (!MainActivity.front) Bell.count(c, k, run.optJSONObject(k)); } else run.remove(k);
        }
        put(c, RUN, run);
    }

    static AlarmManager alarms(Context c) { return c.getSystemService(AlarmManager.class); }

    static PendingIntent fire(Context c, String k, String what) {
        Intent i = new Intent(c, Bell.class).setAction(what).setData(Uri.fromParts("clock", k, null));
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void plan(Context c, String k, long at) {
        AlarmManager m = alarms(c);
        PendingIntent f = fire(c, k, "ring");
        if (Build.VERSION.SDK_INT >= 31 && !m.canScheduleExactAlarms()) m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, f);
        else m.setAlarmClock(new AlarmManager.AlarmClockInfo(at, MainActivity.open(c, k)), f);
    }

    /** After three minutes the bell is silent; the notification stays. */
    static void calm(Context c, String k) {
        AlarmManager m = alarms(c);
        PendingIntent f = fire(c, k, "calm");
        long at = System.currentTimeMillis() + 180000;
        if (Build.VERSION.SDK_INT >= 31 && !m.canScheduleExactAlarms()) m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, f);
        else m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, f);
    }
}
