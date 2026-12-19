using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Windows.Forms;
using System.Text;
using System.Reflection;
using System.Threading.Tasks;
using System.Diagnostics;
using System.Drawing;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

// A separate UI process keeps the live document, inputs and overlays open while
// the local companion service updates its executable and transfers the listener.
internal static class Desktop {
 const string Variable="POKEPULSE_DESKTOP_ADDRESS";
 static readonly Assembly Self=typeof(Desktop).Assembly;
 static byte[] Resource(string name){
  using(var data=Self.GetManifestResourceStream(name))
  using(var copy=new MemoryStream()){data.CopyTo(copy);return copy.ToArray();}
 }
 static Assembly Sdk(object sender,ResolveEventArgs request){
  string name=new AssemblyName(request.Name).Name;
  if(name!="Microsoft.Web.WebView2.WinForms"&&name!="Microsoft.Web.WebView2.Core")return null;
  return Assembly.Load(Resource(name+".dll"));
 }
 // Ignore a duplicate launch until the first child creates its activation
 // event. A failed start must never block another attempt.
 static Process opening;
 static void ReleasePending(){
  if(opening!=null){opening.Dispose();opening=null;}
 }
 internal static void Open(string uri){
  if(opening!=null){
   if(!opening.HasExited)return;
   ReleasePending();
  }
  var info=new ProcessStartInfo(Self.Location,"--desktop"){UseShellExecute=false,WorkingDirectory=AppDomain.CurrentDomain.BaseDirectory};
  info.EnvironmentVariables[Variable]=uri;
  opening=Process.Start(info);
  if(opening==null)throw new IOException();
 }
 internal static bool Activate(string token){
  try{using(var signal=System.Threading.EventWaitHandle.OpenExisting(@"Local\PokePulse.Show."+token)){signal.Set();ReleasePending();return true;}}
  catch(System.Threading.WaitHandleCannotBeOpenedException){return false;}
  catch(UnauthorizedAccessException){return false;}
 }
 internal static int Start(bool test,Func<Stream> page){
  string uri=Environment.GetEnvironmentVariable(Variable);
  Environment.SetEnvironmentVariable(Variable,null);
  if(!test&&(uri==null||!System.Text.RegularExpressions.Regex.IsMatch(uri,@"\Ahttp://127\.0\.0\.1:50665/pokepulse/[0-9a-f]{32}/(?:#(?:battle|startup=[0-9a-f]{32}&battle=[01]))?\z")))return 10;
  string root=test?Path.Combine(Path.GetTempPath(),"PokePulse-test-"+Guid.NewGuid().ToString("N")):
    Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PokePulse");
  try{
   AppDomain.CurrentDomain.AssemblyResolve+=Sdk;
   var loader=Resource("WebView2Loader.dll");
   string sdk=Path.Combine(root,"SDK",AppUpdates.Digest(loader));
   Directory.CreateDirectory(sdk);
   string target=Path.Combine(sdk,"WebView2Loader.dll");
   if(!File.Exists(target)){
    string temp=target+"."+Guid.NewGuid().ToString("N")+".tmp";
    File.WriteAllBytes(temp,loader);
    try{File.Move(temp,target);}catch(IOException){if(!File.Exists(target))throw;File.Delete(temp);}
   }
   using(var hold=File.Open(target,FileMode.Open,FileAccess.Read,FileShare.Read)){
    if(AppUpdates.Digest(File.ReadAllBytes(target))!=AppUpdates.Digest(loader))throw new InvalidDataException("Check the PokePulse SDK folder.");
    return DesktopUi.Run(uri,sdk,Path.Combine(root,"Profile"),test,page);
   }
  }catch(Exception e){
   if(test)Console.Error.WriteLine(e);
   else MessageBox.Show("PokePulse needs the Microsoft Edge WebView2 Runtime for Windows. Install or repair the Evergreen Runtime and reopen PokePulse.\n\n"+e.Message,"PokePulse");
   return 11;
  }finally{
   if(test)try{Directory.Delete(root,true);}catch(IOException){}catch(UnauthorizedAccessException){}
  }
 }
}

internal static class DesktopUi {
 static bool External(string uri){
  Uri link;
  if(!Uri.TryCreate(uri,UriKind.Absolute,out link)||link.Scheme!=Uri.UriSchemeHttps||!String.IsNullOrEmpty(link.UserInfo))return false;
  try{using(var process=Process.Start(new ProcessStartInfo(link.AbsoluteUri){UseShellExecute=true})){}return true;}catch{return false;}
 }
 static void Guard(WebView2 view,Form owner,string address,bool child,bool test){
  var core=view.CoreWebView2;
  var prefs=core.Settings;
  prefs.AreHostObjectsAllowed=false;
  prefs.AreDevToolsEnabled=false;
  prefs.IsStatusBarEnabled=false;
  prefs.AreDefaultContextMenusEnabled=false;
  prefs.IsWebMessageEnabled=false;
  core.NavigationStarting+=(s,e)=>{
   string url=e.Uri.Split('#')[0];
   if(url==(child?"about:blank":address))return;
   e.Cancel=true;
   if(!test&&e.IsUserInitiated)External(e.Uri);
  };
  core.WindowCloseRequested+=(s,e)=>owner.BeginInvoke(new Action(owner.Close));
  core.NewWindowRequested+=async (s,e)=>{
   if(e.Uri!="about:blank"&&e.Uri!=""){
    e.Handled=true;
    if(e.IsUserInitiated&&!test)External(e.Uri);
    return;
   }
   if(child){e.Handled=true;return;}
   using(var wait=e.GetDeferral()){
    var popup=new Form{Text="PokePulse",Size=new Size(440,410),MinimumSize=new Size(300,200),TopMost=true,Icon=owner.Icon};
    try{
     var extra=new WebView2{Dock=DockStyle.Fill};
     popup.Controls.Add(extra);
     popup.CreateControl();
     var handle=popup.Handle;
     await extra.EnsureCoreWebView2Async(core.Environment);
     Guard(extra,popup,address,true,test);
     e.NewWindow=extra.CoreWebView2;
     if(!test)popup.Show(owner);
    }catch{popup.Dispose();e.Handled=true;}
   }
  };
  core.DownloadStarting+=(s,e)=>{
   if(test){e.Cancel=true;return;}
   using(var picker=new SaveFileDialog{FileName=Path.GetFileName(e.ResultFilePath),OverwritePrompt=true,RestoreDirectory=true}){
    if(picker.ShowDialog(owner)!=DialogResult.OK){e.Cancel=true;return;}
    e.ResultFilePath=picker.FileName;e.Handled=true;
   }
  };
 }
 // No live profile, external pages, update checks, Discord or game capture in this test.
 static async Task ServeTest(TcpListener loop,Func<Stream> page){
  try{
   using(var queue=new PokePulse.HeaderQueue())
   while(true){
    using(var client=queue.Next(loop)){
    if(client==null){await Task.Delay(15).ConfigureAwait(false);continue;}
    using(var stream=client.GetStream())
    using(var text=new StreamReader(stream,Encoding.ASCII,false,1024,true)){
     var head=await text.ReadLineAsync();
     if(head==null)continue;
     string line;
     var headers=new StringBuilder(head+"\r\n");
     while(!String.IsNullOrEmpty(line=await text.ReadLineAsync()))headers.Append(line+"\r\n");
     if(head.StartsWith("POST /check/battle/poll ",StringComparison.Ordinal)){
      var host="127.0.0.1:"+((IPEndPoint)loop.LocalEndpoint).Port;
      BattleCapture.Request req;
      bool valid=BattleCapture.Authorized(host,"/check/",headers.ToString()+"\r\n",out req);
      var msg=Encoding.ASCII.GetBytes("HTTP/1.1 "+(valid?"204 No Content":"403 Forbidden")+"\r\nConnection: close\r\nContent-Length: 0\r\n\r\n");
      await stream.WriteAsync(msg,0,msg.Length);
      continue;
     }
     using(var input=page()){
      var header=Encoding.ASCII.GetBytes("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Security-Policy: connect-src 'self'\r\nConnection: close\r\nContent-Length: "+input.Length+"\r\n\r\n");
      await stream.WriteAsync(header,0,header.Length);
      await input.CopyToAsync(stream);
     }
    }
   }}
  }catch(ObjectDisposedException){}catch(SocketException){}catch(IOException){}
 }
 internal static int Run(string uri,string sdk,string profile,bool test,Func<Stream> page){
  CoreWebView2Environment.SetLoaderDllFolderPath(sdk);
  TcpListener loop=null;
  if(test){
   loop=new TcpListener(IPAddress.Loopback,0);loop.Start();
   uri="http://127.0.0.1:"+((IPEndPoint)loop.LocalEndpoint).Port+"/check/";
   Task.Run(()=>ServeTest(loop,page));
  }
  var address=uri.Split('#')[0];
  string token=test?Guid.NewGuid().ToString("N"):address.Split('/')[4];
  int code=test?14:0;
  using(var signal=new System.Threading.EventWaitHandle(false,System.Threading.EventResetMode.AutoReset,@"Local\PokePulse.Show."+token))
  using(var form=new Form{Text="PokePulse",Width=1320,Height=890,MinimumSize=new Size(560,420),StartPosition=FormStartPosition.CenterScreen,BackColor=Color.FromArgb(11,14,23),Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath)})
  using(var view=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=Color.FromArgb(11,14,23),AllowExternalDrop=false})
  using(var poll=new System.Windows.Forms.Timer{Interval=250}){
   var area=Screen.PrimaryScreen.WorkingArea;
   form.Size=new Size(Math.Min(form.Width,area.Width),Math.Min(form.Height,area.Height));
   bool exit=false,prompt=false;
   if(test){form.Opacity=0;form.ShowInTaskbar=false;}
   form.Controls.Add(view);
   var clock=Stopwatch.StartNew();
   poll.Tick+=(s,e)=>{
    if(test&&clock.Elapsed.TotalSeconds>38){form.Close();return;}
    if(signal.WaitOne(0)){
     if(form.WindowState==FormWindowState.Minimized)form.WindowState=FormWindowState.Normal;
     form.Activate();
    }
   };
   form.Shown+=async (s,e)=>{
    poll.Start();
    try{
     var env=await CoreWebView2Environment.CreateAsync(null,profile,null);
     if(test)Console.Error.WriteLine("Runtime "+env.BrowserVersionString);
     await view.EnsureCoreWebView2Async(env);
     Guard(view,form,address,false,test);
     var core=view.CoreWebView2;
     await GameLauncher.Attach(core,form,address,test);
     core.DocumentTitleChanged+=(a,b)=>{
      var title=core.DocumentTitle;
      if(title.StartsWith("PokePulse ",StringComparison.Ordinal)&&title.Length<110)form.Text=title;
     };
     core.ProcessFailed+=(a,b)=>{
      if(!test&&b.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited&&!exit){
       exit=true;
       MessageBox.Show(form,"The desktop rendering process stopped. Reopen PokePulse and check the installed WebView2 Runtime.","PokePulse");
       form.Close();
      }
     };
     core.NavigationCompleted+=(a,b)=>{
      if(!test&&!b.IsSuccess&&b.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled&&!exit)
       MessageBox.Show(form,"The local service is unreachable. Reopen PokePulse.exe from the installation folder.","PokePulse");
     };
     bool loaded=false;
     if(test){
      core.NavigationCompleted+=(a,b)=>{Console.Error.WriteLine("navigation "+b.IsSuccess+" "+b.WebErrorStatus);loaded=b.IsSuccess;};
      core.ProcessFailed+=(a,b)=>Console.Error.WriteLine("renderer "+b.ProcessFailedKind+" "+b.Reason+" "+b.ExitCode);
     }
     await core.AddScriptToExecuteOnDocumentCreatedAsync("Object.defineProperty(window,'pokePulseDesktop',{value:true});");
     core.Navigate(uri);
     if(test){
      for(int i=0;i<95&&!form.IsDisposed;i++){
       await Task.Delay(240);
       if(!loaded)continue;
       if(await core.ExecuteScriptAsync("!!(document.querySelector('#tutorial[open] #tourNext') && document.querySelector('#side .nav') && document.title.includes('PokePulse'))")=="true"){
        await core.ExecuteScriptAsync(@"(async()=>{
          try {
           const cases=['status','pick','play','forget'], out=[];
           for(const k of cases)out.push((await window.pokePulseGame(k)).status);
           const read=await fetch('./battle/poll',{method:'POST',headers:{'X-PokePulse-Battle':'en|200,6900,4200,2600'},cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
           window.integrationResult=out.join(',')+','+read.status;
          }catch(e){window.integrationResult='error'}
        })()");
        for(int w=0;w<65&&await core.ExecuteScriptAsync("!!window.integrationResult")!="true";w++)await Task.Delay(100);
        string actual=await core.ExecuteScriptAsync("window.integrationResult");
        Console.Error.WriteLine("Game bridge and local reader "+actual);
        if(actual!="\"unconfigured,cancelled,unconfigured,cleared,204\""){code=20;break;}
        var result=await core.ExecuteScriptAsync("(()=>{document.querySelector('[data-act=tourSkip]').click();document.querySelector('[data-act=\"go:Settings\"]').click();return !!document.querySelector('#language')})()");
        if(result=="true"){
         var mixer=await core.ExecuteScriptAsync("(()=>{document.querySelector('[data-audio-tab=sounds]').click();return document.querySelectorAll('#audioDesk [data-effect]').length})()");
         code=mixer=="16"?0:17;
         if(code==0){
          var support=await core.ExecuteScriptAsync(@"(()=>{
           document.querySelector('[data-audio-tab=general]').click();
           if(!document.querySelector('#playGameSettings #playGameBrowse'))return false;
           const legal=document.querySelector('#side [data-act=""disclosure""]');
           if(!legal)return false;
           legal.click();
           const faq=document.querySelector('#modal[open] #legalFAQ');
           if(!faq||faq.querySelectorAll('.faqItem').length!==23||!faq.querySelector('#faq-theft').open)return false;
           const query=faq.querySelector('#faqSearch');
           query.value='PokeMMO.exe';query.dispatchEvent(new Event('input',{bubbles:true}));
           if(!faq.querySelector('#faq-play').open||faq.querySelector('#faq-play').hidden)return false;
           faq.querySelector('#faqClear').click();
           if(query.value||faq.querySelectorAll('.faqGroup[hidden]').length)return false;
           document.querySelector('#modal').close();
           const key=document.getElementById('developerKey');
           if(!key || key.type!=='password')return false;
            const panel=document.getElementById('gpPreview');
            if(!panel || !panel.querySelector('#gpTrial') || panel.querySelector('#gpActivity').checked || panel.querySelector('#gpLocation').checked)return false;
            if(panel.querySelectorAll('input[type=number]').length!==12)return false;
           document.querySelector('[data-act=""support:report""]').click();
           const link=document.getElementById('reportLink');
           if(!link || !link.closest('dialog[open]') || link.target!=='_blank')return false;
           const uri=new URL(link.href);
           return uri.origin==='https://github.com' && uri.pathname==='/tntkachingg/PokePulse/issues/new' && uri.searchParams.get('body').includes(appVersion);
          })()");
          if(support!="true")code=18;
         }
        }else code=16;
        break;
       }
      }
      if(code!=0&&loaded)Console.Error.WriteLine(await core.ExecuteScriptAsync("document.body.innerText.slice(0,230)"));
      form.Close();
     }
    }catch(Exception ex){
     code=12;exit=true;
     if(test)Console.Error.WriteLine(ex);
     else if(!form.IsDisposed)MessageBox.Show(form,"Could not open the PokePulse window. Install or repair Microsoft's WebView2 Evergreen Runtime and check write access to your local app data.\n\n"+ex.Message,"PokePulse");
     if(!form.IsDisposed)form.Close();
    }
   };
   form.FormClosing+=async (s,e)=>{
    if(test||exit||view.CoreWebView2==null||e.CloseReason==CloseReason.WindowsShutDown)return;
    e.Cancel=true;
    if(prompt)return;
    prompt=true;
    try{
     if(await view.CoreWebView2.ExecuteScriptAsync("window.pokePulseCanClose?.()!==false")=="false")return;
     await view.CoreWebView2.ExecuteScriptAsync("window.dispatchEvent(new Event('pagehide'))");
    }catch{}finally{prompt=false;}
    exit=true;
    form.BeginInvoke(new Action(form.Close));
   };
   Application.Run(form);
  }
  if(loop!=null)loop.Stop();
  return code;
 }
}
