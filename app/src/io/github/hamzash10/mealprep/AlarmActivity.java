package io.github.hamzash10.mealprep;

import android.app.Activity;
import android.app.KeyguardManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.Chronometer;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONObject;

import java.util.List;

/** What lights up on a locked phone: which dish, what is through, and two big buttons. */
public final class AlarmActivity extends Activity {
    private static AlarmActivity me;
    private Typeface big, text;

    static PendingIntent open(Context c, String k) {
        Intent i = new Intent(c, AlarmActivity.class).setAction("alarm").setData(Uri.fromParts("clock", k, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Something was answered from outside. */
    static void look() { AlarmActivity a = me; if (a != null) a.runOnUiThread(a::paint); }

    static void calm() { AlarmActivity a = me; if (a != null) a.runOnUiThread(() -> a.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)); }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        me = this;
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        big = getResources().getFont(R.font.big);
        text = getResources().getFont(R.font.text);
        paint();
    }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); paint(); }

    @Override
    protected void onDestroy() { if (me == this) me = null; super.onDestroy(); }

    /** The keys on the side stop the bell, as with any clock. */
    @Override
    public boolean onKeyDown(int key, KeyEvent e) {
        if (key != KeyEvent.KEYCODE_VOLUME_DOWN && key != KeyEvent.KEYCODE_VOLUME_UP) return super.onKeyDown(key, e);
        for (JSONObject o : Clocks.ringing(this)) Bell.clear(this, o.optString("k"));
        return true;
    }

    private int dp(float v) { return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics())); }

    private void paint() {
        List<JSONObject> all = Clocks.ringing(this);
        if (all.isEmpty()) { finishAndRemoveTask(); return; }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        JSONObject o = all.get(0);
        String k = o.optString("k");
        int paper = Bell.colour(o, "g", 0xFFF7E9BC), tint = Bell.colour(o, "m", 0xFFEAD79C), dark = Bell.colour(o, "c", 0xFFB23712), ink = getColor(R.color.ink);
        getWindow().setStatusBarColor(paper);
        getWindow().setNavigationBarColor(paper);
        boolean wide = getResources().getConfiguration().screenWidthDp > getResources().getConfiguration().screenHeightDp;

        LinearLayout page = new LinearLayout(this);
        page.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        page.setOrientation(wide ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
        page.setGravity(Gravity.CENTER);
        page.setBackgroundColor(paper);
        page.setPadding(dp(24), dp(20), dp(24), dp(24));

        Bitmap pic = Pics.get(this, o.optString("p"));
        ImageView im = new ImageView(this);
        im.setScaleType(ImageView.ScaleType.FIT_CENTER);
        if (pic != null) im.setImageBitmap(pic);
        page.addView(im, wide ? new LinearLayout.LayoutParams(0, -1, 1) : new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER);
        page.addView(col, wide ? new LinearLayout.LayoutParams(0, -2, 1.1f) : new LinearLayout.LayoutParams(-1, -2));

        String t = o.optString("t");
        col.addView(line(t.isEmpty() ? getString(R.string.over) : t, big, 40, dark));
        col.addView(line(o.optString("d"), text, 19, ink));
        Chronometer ch = new Chronometer(this);   // how long it has been through
        ch.setTypeface(text);
        ch.setTextSize(TypedValue.COMPLEX_UNIT_SP, 22);
        ch.setTextColor(dark);
        ch.setGravity(Gravity.CENTER);
        ch.setTextDirection(View.TEXT_DIRECTION_LTR);
        ch.setBase(SystemClock.elapsedRealtime() - (System.currentTimeMillis() - o.optLong("at")));
        ch.start();
        col.addView(ch, new LinearLayout.LayoutParams(-1, -2));
        for (int i = 1; i < all.size() && i < 4; i++) col.addView(line(all.get(i).optString("t"), text, 18, ink));

        LinearLayout two = new LinearLayout(this);
        two.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.topMargin = dp(26);
        col.addView(two, p);
        LinearLayout.LayoutParams p1 = new LinearLayout.LayoutParams(0, dp(66), 1), p2 = new LinearLayout.LayoutParams(0, dp(66), 1);
        p2.setMarginStart(dp(10));
        two.addView(button(R.string.ok, dark, 0xFFFFFFFF, v -> { Clocks.quiet(this, null); paint(); }), p1);
        two.addView(button(R.string.two, tint, ink, v -> { Clocks.two(this, k); paint(); }), p2);
        LinearLayout.LayoutParams p3 = new LinearLayout.LayoutParams(-1, dp(56));
        p3.topMargin = dp(8);
        col.addView(button(R.string.open, 0, dark, v -> dish(k)), p3);
        setContentView(page);
    }

    private TextView line(String s, Typeface f, float sp, int colour) {
        TextView v = new TextView(this);
        v.setText(s);
        v.setTypeface(f);
        v.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        v.setTextColor(colour);
        v.setGravity(Gravity.CENTER);
        v.setIncludeFontPadding(false);
        v.setLayoutParams(new LinearLayout.LayoutParams(-1, -2));
        return v;
    }

    private Button button(int s, int back, int colour, View.OnClickListener f) {
        Button b = new Button(this);
        b.setText(s);
        b.setAllCaps(false);
        b.setTypeface(big);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 21);
        b.setTextColor(colour);
        b.setIncludeFontPadding(false);
        b.setPadding(dp(8), 0, dp(8), 0);
        b.setStateListAnimator(null);
        GradientDrawable g = new GradientDrawable(), m = new GradientDrawable();
        g.setCornerRadius(dp(33));
        g.setColor(back);
        m.setCornerRadius(dp(33));
        m.setColor(0xFFFFFFFF);
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33000000), g, m));
        b.setOnClickListener(f);
        return b;
    }

    /** To the step in the app; the phone asks for its lock first. */
    private void dish(String k) {
        Clocks.quiet(this, null);
        KeyguardManager m = getSystemService(KeyguardManager.class);
        if (!m.isKeyguardLocked()) { go(k); return; }
        m.requestDismissKeyguard(this, new KeyguardManager.KeyguardDismissCallback() {
            @Override public void onDismissSucceeded() { go(k); }
            @Override public void onDismissCancelled() { finishAndRemoveTask(); }
            @Override public void onDismissError() { finishAndRemoveTask(); }
        });
    }

    private void go(String k) { startActivity(MainActivity.intent(this, k)); finishAndRemoveTask(); }
}
