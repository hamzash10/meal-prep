package io.github.hamzash10.mealprep;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.drawable.Icon;
import android.util.Base64;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/** The pictures of the dishes that count, as the page gave them. */
final class Pics {
    private Pics() { }

    private static File file(Context c, String name) { return new File(c.getFilesDir(), "pic-" + name.replaceAll("[^A-Za-z0-9_-]", "_")); }

    static boolean has(Context c, String name) { return !name.isEmpty() && file(c, name).length() > 0; }

    static void put(Context c, String name, String b64) {
        if (name.isEmpty() || b64.length() > 1500000) return;
        File f = file(c, name), t = new File(f.getPath() + ".new");
        try (FileOutputStream o = new FileOutputStream(t)) {
            o.write(Base64.decode(b64, Base64.DEFAULT));
        } catch (IOException | IllegalArgumentException e) { t.delete(); return; }
        if (!t.renameTo(f)) t.delete();
    }

    static Bitmap get(Context c, String name) { return has(c, name) ? BitmapFactory.decodeFile(file(c, name).getPath()) : null; }

    /** A square one for a notification. */
    static Icon icon(Context c, String name) {
        Bitmap b = get(c, name);
        if (b == null) return null;
        int s = 192;
        Bitmap q = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888);
        float k = Math.min(s / (float) b.getWidth(), s / (float) b.getHeight());
        android.graphics.RectF to = new android.graphics.RectF(0, 0, b.getWidth() * k, b.getHeight() * k);
        to.offset((s - to.width()) / 2, (s - to.height()) / 2);
        new Canvas(q).drawBitmap(b, null, to, new android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG));
        return Icon.createWithBitmap(q);
    }
}
