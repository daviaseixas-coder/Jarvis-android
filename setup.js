// Roda no build (depois do cap sync): adiciona as funções nativas do Android
const fs=require('fs'),dir='android/app/src/main/',pkg=dir+'java/com/jarvis/mobile/';
if(!fs.existsSync(dir+'AndroidManifest.xml'))process.exit(0);
fs.writeFileSync(pkg+'MainActivity.java',`package com.jarvis.mobile;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b){ registerPlugin(JarvisPlugin.class); super.onCreate(b); }
}
`);
fs.writeFileSync(pkg+'JarvisPlugin.java',String.raw`package com.jarvis.mobile;
import android.content.*;
import android.content.pm.*;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.text.Normalizer;
import java.util.*;

@CapacitorPlugin(name="Jarvis")
public class JarvisPlugin extends Plugin {
  private String norm(String s){ return Normalizer.normalize(s,Normalizer.Form.NFD).replaceAll("\\p{M}","").toLowerCase().trim(); }
  private List<ResolveInfo> apps(){
    Intent i=new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
    return getContext().getPackageManager().queryIntentActivities(i,0);
  }
  private void start(Intent i,PluginCall c,String name){
    try{ i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); JSObject r=new JSObject(); r.put("name",name); c.resolve(r); }
    catch(Exception e){ c.reject("o Android não conseguiu abrir"); }
  }
  @PluginMethod public void openApp(PluginCall c){
    String q=norm(c.getString("name",""));
    PackageManager pm=getContext().getPackageManager();
    ResolveInfo best=null; int score=0;
    for(ResolveInfo a:apps()){
      String l=norm(a.loadLabel(pm).toString());
      int s=l.equals(q)?3:l.startsWith(q)?2:l.contains(q)?1:0;
      if(!q.isEmpty()&&s>score){best=a;score=s;}
    }
    if(best==null){c.reject("não achei esse aplicativo");return;}
    start(pm.getLaunchIntentForPackage(best.activityInfo.packageName),c,best.loadLabel(pm).toString());
  }
  @PluginMethod public void games(PluginCall c){
    PackageManager pm=getContext().getPackageManager();
    TreeSet<String> names=new TreeSet<>();
    if(Build.VERSION.SDK_INT>=26) for(ResolveInfo a:apps())
      if(a.activityInfo.applicationInfo.category==ApplicationInfo.CATEGORY_GAME) names.add(a.loadLabel(pm).toString());
    JSObject r=new JSObject(); r.put("list",String.join(", ",names)); c.resolve(r);
  }
  @PluginMethod public void gallery(PluginCall c){
    start(Intent.makeMainSelectorActivity(Intent.ACTION_MAIN,Intent.CATEGORY_APP_GALLERY),c,"galeria");
  }
  @PluginMethod public void volume(PluginCall c){
    AudioManager m=(AudioManager)getContext().getSystemService(Context.AUDIO_SERVICE);
    int d=c.getInt("dir",1)>0?AudioManager.ADJUST_RAISE:AudioManager.ADJUST_LOWER;
    for(int n=0;n<2;n++) m.adjustStreamVolume(AudioManager.STREAM_MUSIC,d,AudioManager.FLAG_SHOW_UI);
    c.resolve();
  }
  private boolean canWrite(){ return Build.VERSION.SDK_INT<23||Settings.System.canWrite(getContext()); }
  private void askWrite(){
    Intent i=new Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS,Uri.parse("package:"+getContext().getPackageName()));
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i);
  }
  @PluginMethod public void permissions(PluginCall c){ if(!canWrite()) askWrite(); c.resolve(); }
  @PluginMethod public void brightness(PluginCall c){
    if(!canWrite()){askWrite();c.reject("permita modificar configurações e repita o comando");return;}
    ContentResolver cr=getContext().getContentResolver();
    int now=Settings.System.getInt(cr,Settings.System.SCREEN_BRIGHTNESS,128);
    Settings.System.putInt(cr,Settings.System.SCREEN_BRIGHTNESS_MODE,Settings.System.SCREEN_BRIGHTNESS_MODE_MANUAL);
    Settings.System.putInt(cr,Settings.System.SCREEN_BRIGHTNESS,Math.max(10,Math.min(255,now+c.getInt("dir",1)*50)));
    c.resolve();
  }
  @PluginMethod public void dial(PluginCall c){
    start(new Intent(Intent.ACTION_DIAL,Uri.parse("tel:"+Uri.encode(c.getString("number","")))),c,"telefone");
  }
}
`);
const f=dir+'AndroidManifest.xml';let m=fs.readFileSync(f,'utf8');
if(!m.includes('TTS_SERVICE'))m=m.replace('</manifest>',`<queries>
<intent><action android:name="android.intent.action.TTS_SERVICE"/></intent>
<intent><action android:name="android.speech.RecognitionService"/></intent>
<intent><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent>
</queries>
<uses-permission android:name="android.permission.RECORD_AUDIO"/>
<uses-permission android:name="android.permission.WRITE_SETTINGS"/>
</manifest>`);
fs.writeFileSync(f,m);
