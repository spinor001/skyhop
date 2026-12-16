package com.skyhop.cloudduel;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;
public class MainActivity extends Activity {
 private WebView game;
 private static final String origin="https://appassets.androidplatform.net/";
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  game=new WebView(this);
  setContentView(game);
  WebSettings settings=game.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
  settings.setAllowFileAccess(false);
  settings.setAllowContentAccess(false);
  game.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
   @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
    String url=r.getUrl().toString();
    if(url.startsWith(origin)){
     String path=url.substring(origin.length());
     String mime=path.endsWith(".js")?"application/javascript":path.endsWith(".css")?"text/css":path.endsWith(".png")?"image/png":path.endsWith(".webmanifest")?"application/manifest+json":"text/html";
     try{return new WebResourceResponse(mime,"UTF-8",getAssets().open(path));}catch(IOException ignored){}
    }
    if(r.getMethod().equals("POST") && url.endsWith("/match"))return null;
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  game.loadUrl(origin+"index.html");
 }
 @Override public void onWindowFocusChanged(boolean focus){
  super.onWindowFocusChanged(focus);
  if(focus)getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 @Override protected void onPause(){game.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();game.onResume();}
 @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}
