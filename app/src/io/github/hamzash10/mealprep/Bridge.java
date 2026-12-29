package io.github.hamzash10.mealprep;

import android.webkit.JavascriptInterface;

/** What the page can ask of the phone: window.MealPrepApp. Only the page of the app itself is ever opened here (see MainActivity). */
final class Bridge {
    private final MainActivity a;

    Bridge(MainActivity a) { this.a = a; }

    @JavascriptInterface public int version() { return 1; }

    /** The page is drawn and can be spoken to: MealPrepBack(what, with). */
    @JavascriptInterface public void ready() { a.runOnUiThread(a::ready); }

    /** All clocks that count now, see Clocks. */
    @JavascriptInterface public void clocks(String json) {
        Clocks.take(a.getApplicationContext(), json);
        if (json.length() > 2) a.runOnUiThread(a::ask);
    }

    @JavascriptInterface public String news() { return Clocks.news(a.getApplicationContext()); }

    @JavascriptInterface public boolean heard(String k) { return Clocks.heard(a.getApplicationContext(), k); }

    /** The picture of a dish that counts, once. */
    @JavascriptInterface public boolean hasPic(String name) { return Pics.has(a.getApplicationContext(), name); }

    @JavascriptInterface public void pic(String name, String b64) { Pics.put(a.getApplicationContext(), name, b64); }

    /** The bell in the app itself, on the loudness of the alarm clock. */
    @JavascriptInterface public void ring() { a.runOnUiThread(a::ring); }

    @JavascriptInterface public void quiet() { a.runOnUiThread(a::quiet); }

    @JavascriptInterface public void awake(boolean on) { a.runOnUiThread(() -> a.awake(on)); }

    @JavascriptInterface public void bars(String colour) { a.runOnUiThread(() -> a.bars(colour)); }

    @JavascriptInterface public void share(String text) { a.runOnUiThread(() -> a.share(text)); }

    @JavascriptInterface public void copy(String text) { a.runOnUiThread(() -> a.copy(text)); }

    /** A file where he wants it; MealPrepBack('saved') when it lies there. */
    @JavascriptInterface public void save(String name, String text) { a.runOnUiThread(() -> a.save(name, text)); }

    /** Will it be heard? {"notes":true,"exact":true,"full":true} */
    @JavascriptInterface public String state() { return a.state(); }

    @JavascriptInterface public void settings() { a.runOnUiThread(a::settings); }
}
