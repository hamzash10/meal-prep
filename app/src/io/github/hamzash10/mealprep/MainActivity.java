package io.github.hamzash10.mealprep;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.SoundPool;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONObject;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/** The page of the app, as it stands on the net: what is new there is new here. The phone keeps it, so it opens without a connection too. */
public final class MainActivity extends Activity {
    private static final String HOME = "https://hamzash10.github.io/meal-prep/";
    private static final int PICK = 1, SAVE = 2, NOTES = 3;

    /** He is looking at it. */
    static volatile boolean front;

    private String home = HOME;
    /** Where he is in the page, #… as in its address. */
    private String at = "";
    private WebView web;
    private View lost;
    private boolean ready, asked;
    private final List<String> later = new ArrayList<>();
    private ValueCallback<Uri[]> pick;
    private String saving;
    private SoundPool bell;
    private int pips, playing, tries;

    static Intent intent(Context c, String k) {
        return new Intent(c, MainActivity.class).setAction("open").setData(Uri.fromParts("clock", k, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    }

    static PendingIntent open(Context c, String k) {
        return PendingIntent.getActivity(c, 0, intent(c, k), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        boolean test = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (test) {
            WebView.setWebContentsDebuggingEnabled(true);
            android.content.SharedPreferences p = getSharedPreferences("test", MODE_PRIVATE);
            if (getIntent().getStringExtra("home") != null) p.edit().putString("home", getIntent().getStringExtra("home")).commit();
            home = p.getString("home", HOME);
        }
        Bell.channels(this);
        bell = new SoundPool.Builder().setMaxStreams(1).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()).build();
        pips = bell.load(this, R.raw.bell, 1);
        setContentView(new FrameLayout(this));
        // the phone may have put the app away while he was elsewhere, or begins it anew because its colours changed: back to where he was
        if (b != null && System.currentTimeMillis() - b.getLong("when") < 6 * 3600000L) at = b.getString("at", "");
        page();
        take(getIntent());
    }

    private void page() {
        ready = false;
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.paper));
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setGeolocationEnabled(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setUserAgentString(s.getUserAgentString() + " MealPrepApp/1");
        web.addJavascriptInterface(new Bridge(this), "MealPrepApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().startsWith(home)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* nothing on this phone opens it */ }
                return true;
            }

            @Override
            public void onPageStarted(WebView v, String url, android.graphics.Bitmap f) { ready = false; }

            @Override
            public void doUpdateVisitedHistory(WebView v, String url, boolean again) { int i = url.indexOf('#'); at = i < 0 ? "" : url.substring(i); }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                if (tries++ > 1) { lost(true); return; }
                v.setVisibility(View.INVISIBLE);   // what the phone keeps for an opening without a connection may need a moment to wake up
                v.postDelayed(() -> { if (v == web && !ready) v.loadUrl(home + at); }, 700);
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {   // the page fell over: a new one, at the same place
                ((ViewGroup) findViewById(android.R.id.content)).removeAllViews();
                setContentView(new FrameLayout(MainActivity.this));
                v.destroy();
                page();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> f, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = f;
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PICK); }
                catch (ActivityNotFoundException e) { pick = null; return false; }
                return true;
            }
        });
        root().addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(home + at);
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        b.putString("at", at);
        b.putLong("when", System.currentTimeMillis());
    }

    private ViewGroup root() { return (ViewGroup) ((ViewGroup) findViewById(android.R.id.content)).getChildAt(0); }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); take(i); }

    private void take(Intent i) {
        String a = i.getAction();
        Uri u = i.getData();
        if (u == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        if ("open".equals(a)) tell("open", u.getSchemeSpecificPart());
        else if (Intent.ACTION_VIEW.equals(a) && "mealprep".equals(u.getScheme()) && i.getStringExtra("data") != null) tell("copy", i.getStringExtra("data"));
        i.setData(null);
    }

    // ---------- the page is there, or it is not

    void ready() {
        ready = true;
        tries = 0;
        lost(false);
        for (String s : later) web.evaluateJavascript(s, null);
        later.clear();
    }

    private void tell(String what, String with) {
        String s = "window.MealPrepBack&&MealPrepBack(" + JSONObject.quote(what) + "," + (with == null ? "null" : JSONObject.quote(with)) + ")";
        if (ready) web.evaluateJavascript(s, null); else later.add(s);
    }

    private void lost(boolean on) {
        web.setVisibility(on ? View.INVISIBLE : View.VISIBLE);
        if (!on) { if (lost != null) root().removeView(lost); lost = null; return; }
        if (lost != null) return;
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        l.setBackgroundColor(getColor(R.color.paper));
        int m = Math.round(28 * getResources().getDisplayMetrics().density);
        l.setPadding(m, m, m, m);
        l.addView(words(R.string.lost, R.font.big, 34, R.color.gold));
        l.addView(words(R.string.lost_d, R.font.text, 18, R.color.ink));
        Button b = new Button(this);
        b.setText(R.string.again);
        b.setAllCaps(false);
        b.setTypeface(getResources().getFont(R.font.big));
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20);
        b.setTextColor(Color.WHITE);
        b.setIncludeFontPadding(false);
        b.setStateListAnimator(null);
        android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable();
        g.setCornerRadius(m * 1.2f);
        g.setColor(getColor(R.color.gold));
        b.setBackground(g);
        b.setPadding(m, 0, m, 0);
        b.setOnClickListener(v -> { tries = 1; lost(false); web.loadUrl(home + at); });
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, m * 2);
        p.topMargin = m;
        l.addView(b, p);
        lost = l;
        root().addView(l, new FrameLayout.LayoutParams(-1, -1));
    }

    private TextView words(int s, int font, float sp, int colour) {
        TextView v = new TextView(this);
        v.setText(s);
        v.setTypeface(getResources().getFont(font));
        v.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        v.setTextColor(getColor(colour));
        v.setGravity(Gravity.CENTER);
        v.setIncludeFontPadding(false);
        return v;
    }

    @Override
    public void onBackPressed() {
        if (lost == null && web.canGoBack()) web.goBack();
        else if (lost == null && ready) web.evaluateJavascript("!!(window.MealPrepBack&&MealPrepBack('up'))", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
        else moveTaskToBack(true);
    }

    // ---------- in front of him or not

    @Override
    protected void onStart() {
        super.onStart();
        web.resumeTimers();
        web.onResume();
        Clocks.outside(this, false);
    }

    @Override
    protected void onResume() {
        super.onResume();
        front = true;
        Clocks.outside(this, false);
        Clocks.quiet(this, null);   // he has come: the page shows what is through
    }

    @Override
    protected void onPause() { front = false; super.onPause(); }

    /** He leaves: a busy phone may take seconds until onStop. */
    @Override
    protected void onUserLeaveHint() { super.onUserLeaveHint(); Clocks.outside(this, true); }

    @Override
    protected void onStop() {
        super.onStop();
        web.onPause();
        web.pauseTimers();
        Clocks.outside(this, true);
    }

    @Override
    protected void onDestroy() {
        bell.release();
        root().removeAllViews();
        web.resumeTimers();
        web.destroy();
        super.onDestroy();
    }

    // ---------- what the page asks for

    void ring() { playing = bell.play(pips, 1, 1, 1, 0, 1); }

    void quiet() { if (playing != 0) bell.stop(playing); playing = 0; }

    void awake(boolean on) {
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    void bars(String colour) {
        int c;
        try { c = Color.parseColor(colour); } catch (IllegalArgumentException e) { return; }
        getWindow().setStatusBarColor(c);
        getWindow().setNavigationBarColor(c);
    }

    void share(String text) { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null)); }

    void copy(String text) { getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Meal Prep", text)); }

    void save(String name, String text) {
        saving = text;
        try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain").putExtra(Intent.EXTRA_TITLE, name), SAVE); }
        catch (ActivityNotFoundException e) { saving = null; share(text); }
    }

    @Override
    protected void onActivityResult(int what, int how, Intent i) {
        Uri u = how == RESULT_OK && i != null ? i.getData() : null;
        if (what == PICK && pick != null) { pick.onReceiveValue(u == null ? null : new Uri[]{u}); pick = null; }
        if (what == SAVE && saving != null) {
            String t = saving;
            saving = null;
            if (u == null) return;
            try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(t.getBytes(StandardCharsets.UTF_8)); }
            catch (IOException | RuntimeException e) { tell("unsaved", null); return; }
            tell("saved", null);
        }
    }

    /** The first clock he starts: may the phone show it and ring? */
    void ask() {
        if (asked || Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return;
        asked = true;
        requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTES);
    }

    @Override
    public void onRequestPermissionsResult(int what, String[] p, int[] r) { if (what == NOTES) tell("state", state()); }

    String state() {
        NotificationManager m = Bell.notes(this);
        boolean full = Build.VERSION.SDK_INT < 34 || m.canUseFullScreenIntent(), exact = Build.VERSION.SDK_INT < 31 || Clocks.alarms(this).canScheduleExactAlarms();
        boolean notes = m.areNotificationsEnabled() && m.getNotificationChannel("bell").getImportance() != NotificationManager.IMPORTANCE_NONE;
        return "{\"notes\":" + notes + ",\"exact\":" + exact + ",\"full\":" + full + "}";
    }

    void settings() { startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); }
}
