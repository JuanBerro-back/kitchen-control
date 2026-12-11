package com.juanberro.kitchencontrol;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Contenedor nativo de la app web "Kitchen Control".
 *
 * Los archivos del frontend viven en assets/www y se sirven a través de
 * https://appassets.androidplatform.net (origen seguro, así funcionan
 * localStorage y los módulos ES). Los datos se guardan en el propio teléfono.
 */
public class MainActivity extends Activity {

    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String FALLBACK_ASSET = "www/index.html";

    private WebView webView;
    private final Map<String, String> mimeTypes = new HashMap<>();

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        mimeTypes.put("html", "text/html");
        mimeTypes.put("js", "application/javascript");
        mimeTypes.put("mjs", "application/javascript");
        mimeTypes.put("css", "text/css");
        mimeTypes.put("json", "application/json");
        mimeTypes.put("svg", "image/svg+xml");
        mimeTypes.put("png", "image/png");
        mimeTypes.put("jpg", "image/jpeg");
        mimeTypes.put("jpeg", "image/jpeg");
        mimeTypes.put("webp", "image/webp");
        mimeTypes.put("ico", "image/x-icon");
        mimeTypes.put("woff", "font/woff");
        mimeTypes.put("woff2", "font/woff2");
        mimeTypes.put("ttf", "font/ttf");
        mimeTypes.put("xml", "application/xml");
        mimeTypes.put("txt", "text/plain");
        mimeTypes.put("map", "application/json");

        webView = new WebView(this);
        webView.setBackgroundColor(0xFFFFFFFF);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setTextZoom(100);

        webView.addJavascriptInterface(new FileSaver(), "AndroidSaver");
        webView.setWebViewClient(new AssetClient());
        setContentView(webView);

        if (savedInstanceState == null) {
            webView.loadUrl("https://" + ASSET_HOST + "/index.html");
        } else {
            webView.restoreState(savedInstanceState);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && webView != null && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    /** Sirve los archivos del APK bajo un origen https. */
    private class AssetClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null || !ASSET_HOST.equals(uri.getHost())) {
                return null;
            }

            String path = uri.getPath();
            boolean looksLikeFile = path != null && path.lastIndexOf('.') > path.lastIndexOf('/');
            String assetPath = "www" + (path == null || path.equals("/") ? "/index.html" : path);

            if (!looksLikeFile) {
                assetPath = FALLBACK_ASSET; // rutas del SPA -> index.html
            }

            try {
                InputStream stream = getAssets().open(assetPath);
                return new WebResourceResponse(guessMime(assetPath), "utf-8", stream);
            } catch (IOException notFound) {
                if (!assetPath.equals(FALLBACK_ASSET)) {
                    try {
                        InputStream stream = getAssets().open(FALLBACK_ASSET);
                        return new WebResourceResponse("text/html", "utf-8", stream);
                    } catch (IOException ignored) {
                        // sin fallback: se deja pasar la petición
                    }
                }
                return null;
            }
        }
    }

    private String guessMime(String assetPath) {
        int dot = assetPath.lastIndexOf('.');
        if (dot < 0) return "application/octet-stream";
        String mime = mimeTypes.get(assetPath.substring(dot + 1).toLowerCase());
        return mime != null ? mime : "application/octet-stream";
    }

    /** Puente JS -> Android para guardar exportaciones (Excel/PDF/XML). */
    private class FileSaver {
        @JavascriptInterface
        public void saveBase64(String base64, String fileName, String mime) {
            String message;
            try {
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, fileName);
                values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, "Download/ControlInventario");

                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) throw new IOException("MediaStore rechazó el archivo");

                OutputStream out = getContentResolver().openOutputStream(uri);
                if (out == null) throw new FileNotFoundException("No se pudo abrir el destino");

                try {
                    out.write(bytes);
                    out.flush();
                } finally {
                    out.close();
                }
                message = "Guardado en Descargas/ControlInventario/" + fileName;
            } catch (Exception error) {
                message = "No se pudo guardar " + fileName + ": " + error.getMessage();
            }

            final String label = message;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Toast.makeText(MainActivity.this, label, Toast.LENGTH_LONG).show();
                }
            });
        }
    }
}
