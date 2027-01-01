package app.viewradar;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;
/** One screen: shows the pages packed inside the app. Every outside link opens in the phone's own apps. */
public class Main extends Activity {
  static final String HOST = "viewradar.invalid";
  WebView web;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(0xFF0E2238);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false);
    web.setWebViewClient(new Pages(this));
    setContentView(web);
    if (b == null || web.restoreState(b) == null) web.loadUrl("https://" + HOST + "/index.html");
  }
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  static class Pages extends WebViewClient {
      final Activity app;
      Pages(Activity a) { app = a; }
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!HOST.equals(u.getHost())) return null;
        String n = u.getLastPathSegment() == null ? "index.html" : u.getLastPathSegment();
        try { return new WebResourceResponse(n.endsWith(".js") ? "text/javascript" : "text/html", "utf-8", app.getAssets().open(n)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, new ByteArrayInputStream(new byte[0])); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        if ("https".equals(r.getUrl().getScheme())) try { app.startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
        return true;
      }
  }
}
