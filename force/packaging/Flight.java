package games.cronos880.force42;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
public final class Flight extends Activity {
 private WebView game;
 @Override public void onCreate(Bundle bundle) {
  super.onCreate(bundle);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  game=new WebView(this);
  game.setBackgroundColor(0xff031627);
  WebSettings prefs=game.getSettings();
  prefs.setJavaScriptEnabled(true);
  prefs.setDomStorageEnabled(true);
  prefs.setAllowFileAccess(false);
  prefs.setAllowContentAccess(false);
  prefs.setBlockNetworkLoads(true);
  prefs.setMediaPlaybackRequiresUserGesture(false);
  game.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r){ return true; }
  });
  setContentView(game);
  game.loadUrl("file:///android_asset/index.html");
 }
 @Override public void onWindowFocusChanged(boolean focused) {
  super.onWindowFocusChanged(focused);
  if(focused) getWindow().getDecorView().setSystemUiVisibility(
   View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_FULLSCREEN);
 }
 @Override protected void onPause(){
  game.evaluateJavascript("if(typeof pause==='function')pause()",null);
  game.onPause();super.onPause();
 }
 @Override protected void onResume(){super.onResume();game.onResume();}
 @Override public void onBackPressed(){
  game.evaluateJavascript("typeof sorties!=='undefined'&&sorties.open ? (sorties.close(),false) : typeof settings!=='undefined'&&settings.open ? (settings.close(),false) : typeof state==='undefined'||state==='home' ? true : (state==='play'?pause():home(),false)",
   new ValueCallback<String>(){ public void onReceiveValue(String v){if("true".equals(v))finish();}});
 }
}
