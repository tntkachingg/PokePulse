using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Diagnostics;
using System.Threading.Tasks;
using System.IO;
using System.Windows.Forms;
using Windows.Media.Ocr;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using System.Net;
using System.Net.Sockets;
using System.Text;
[assembly: System.Reflection.AssemblyTitle("PokePulse V2.3")]
[assembly: System.Reflection.AssemblyProduct("PokePulse")]
[assembly: System.Reflection.AssemblyVersion("2.3.0.0")]
[assembly: System.Reflection.AssemblyFileVersion("2.3.0.0")]

static class PokePulse {
#if PORTABLE
 static Stream Page(){return typeof(PokePulse).Assembly.GetManifestResourceStream("PokePulse.html");}
#else
 static string Local=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"PokePulse.html");
 static Stream Page(){return File.OpenRead(Local);}
#endif
 static long PageSize(){using(var page=Page())return page.Length;}
 static bool MatchesPage(byte[] bytes){
  using(var page=Page())
  using(var hash=System.Security.Cryptography.SHA256.Create()){
   return Convert.ToBase64String(hash.ComputeHash(page))==Convert.ToBase64String(hash.ComputeHash(bytes));
  }
 }

 [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool SetProcessDPIAware();
 [STAThread] public static int Main(string[] args) {
  if(args.Length==1&&(args[0]=="--desktop"||args[0]=="--check-desktop")){
   SetProcessDPIAware();Application.EnableVisualStyles();
   return Desktop.Start(args[0]=="--check-desktop",Page);
  }
  if(args.Length==1 && args[0]=="--check-game-launcher")return GameLauncher.Check();
  if(args.Length==1 && args[0]=="--check-startup")return AutoLaunch.Check();
  if(args.Length==1 && args[0]=="--check-battle")return BattleCapture.Check();
  if(args.Length==1 && args[0]=="--check-discord-connection")return DiscordPresence.CheckConnection();
  if(args.Length==1 && args[0]=="--check-discord")return DiscordPresence.Check();
#if UPDATE_TEST
  if(args.Length==4&&args[0]=="--test-retry"){
   try{return AppUpdates.TestRetry(args[1],args[2],args[3]);}
   catch(Exception ex){Console.Error.WriteLine(ex.ToString());return 65;}
  }
  if(args.Length==4&&args[0]=="--test-handoff"){
   try{
    string sha=PackageInstaller.Apply(File.ReadAllBytes(args[1]),args[2],args[3],false);
    AppUpdates.ResumeTest(sha);
    return 0;
   }catch{return 62;}
  }
  if(args.Length==1&&args[0]=="--resume"&&Environment.GetEnvironmentVariable("POKEPULSE_TEST_HANDOFF")=="yes"){
   PackageInstaller.CleanupPrevious(Environment.GetEnvironmentVariable("POKEPULSE_PREVIOUS"));
   if(Environment.GetEnvironmentVariable("POKEPULSE_RESUME")!="00112233445566778899aabbccddeeff")return 63;
   if(CheckPage()!=0)return 64;
   File.WriteAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"handoff-test.json"),AppUpdates.Status());
   return 0;
  }
  if(args.Length>=4 && args[0]=="--test-package"){
   try{PackageInstaller.Apply(File.ReadAllBytes(args[1]),args[2],args[3],args.Length==5);return 0;}
   catch(Exception ex){Console.Error.WriteLine(ex.ToString());return 61;}
  }
#endif
  if(args.Length==1 && args[0]=="--check-updates")return AppUpdates.Check();
  if(args.Length==1 && args[0]=="--check"){
   try{
    using(var image=new Bitmap(430,88)){
     using(var g=Graphics.FromImage(image)){g.Clear(Color.White);g.DrawString("Garchomp",new Font("Arial",34),Brushes.Black,12,9);}
     string found=Recognize(image).GetAwaiter().GetResult();
     return found.ToLowerInvariant().Contains("garchomp")?0:2;
    }
   }catch{return 3;}
  }
  bool watching=AutoLaunch.Watching(args);
  if(watching&&!AutoLaunch.Registered())return 0;
  SetProcessDPIAware();Application.EnableVisualStyles();
  if((args.Length==1 && args[0]=="--wiki")||Path.GetFileNameWithoutExtension(Application.ExecutablePath)=="WikiLens"){Application.Run(new Lookup());return 0;}
#if PORTABLE
  using(var page=Page()){
   if(page==null||page.Length==0){if(!watching)MessageBox.Show("Could not read the bundled app. Extract the ZIP again.","PokePulse");return 1;}
  }
#else
  if(!File.Exists(Local)){if(!watching)MessageBox.Show("Extract PokePulse.html and PokePulse.exe into the same folder.");return 1;}
#endif
  if(args.Length==1 && args[0]=="--check-page")return CheckPage();
  try{
   string resume=Environment.GetEnvironmentVariable("POKEPULSE_RESUME");
   Environment.SetEnvironmentVariable("POKEPULSE_RESUME",null);
   Guid previous;
   bool handoff=args.Length==1&&args[0]=="--resume"&&Guid.TryParseExact(resume,"N",out previous);
   string token=handoff?resume:Guid.NewGuid().ToString("N");
   var previousFile=Environment.GetEnvironmentVariable("POKEPULSE_PREVIOUS");
   Environment.SetEnvironmentVariable("POKEPULSE_PREVIOUS",null);
   if(handoff&&previousFile!=null)Task.Run(()=>PackageInstaller.CleanupPrevious(previousFile));
   // A stable loopback origin lets the browser remember the user's notification choice.
   // Never serve the directory or open an origin already owned by another process.
   var waiting=Stopwatch.StartNew();
   for(;;){
    bool first;
    using(var open=new System.Threading.EventWaitHandle(false,System.Threading.EventResetMode.AutoReset,@"Local\PokePulse."+typeof(PokePulse).Assembly.GetName().Version+".Open",out first)){
     if(!first){
      if(!handoff||waiting.ElapsedMilliseconds>=6000){if(!watching)open.Set();return 0;}
     }else if(RunApp(open,token,handoff,watching)){
      if(AppUpdates.Updated)AppUpdates.Resume(token);
      return 0;
     }
    }
    // Never hold the instance event while waiting or showing a busy prompt.
    if(!handoff||waiting.ElapsedMilliseconds>=6000)break;
    System.Threading.Thread.Sleep(150);
   }
   if(!watching)MessageBox.Show("The local address is busy. Close older PokePulse windows. If Start with PokeMMO is on in another installation, turn it off there or exit its launcher. Then reopen PokePulse.","PokePulse");
   return 2;
  }catch{if(!watching)MessageBox.Show("Could not start PokePulse. Check the Windows installation and the WebView2 Runtime.");return 1;}
 }
 static void OpenApp(string uri){
  Desktop.Open(uri);
 }
 static bool RunApp(System.Threading.EventWaitHandle open,string token,bool handoff,bool watching){
  const int port=50665;
  string host="127.0.0.1:"+port;
  string route="/pokepulse/"+token+"/";
  string address="http://"+host+route;
  TcpListener listener=new TcpListener(IPAddress.Loopback,port);
  try{
   listener.ExclusiveAddressUse=true;
   try{listener.Start(6);}catch(SocketException){return false;}
   using(var queue=new HeaderQueue())
   using(var discord=new DiscordPresence()){
   var battle=new BattleCapture();
   var startup=new AutoLaunch(address,Application.ExecutablePath,token,handoff);
   if(!handoff&&!watching){OpenApp(address);startup.PageSeen();}
   var idle=Stopwatch.StartNew();
   while(!AppUpdates.Updated&&(startup.Enabled||AppUpdates.Installing||idle.Elapsed.TotalMinutes<5)){
    var peer=queue.Next(listener);
    if(peer==null){
     if(open.WaitOne(queue.HasPeers?20:80)){
      if(!startup.RestoreOpenWindow()&&!Desktop.Activate(token))OpenApp(address);
      startup.PageSeen();idle.Restart();
     }
     if(!listener.Pending()&&!AppUpdates.Installing)startup.Poll(OpenApp);
     continue;
    }
    try{
     bool responding=false;
     try{
      peer.ReceiveTimeout=1500;peer.SendTimeout=6000;
      if(Respond(peer,host,route,out responding,discord,battle,startup))idle.Restart();
     }finally{if(!responding)peer.Dispose();}
    }catch(IOException){}catch(SocketException){}
   }
   return true;
   }
  }finally{listener.Stop();}
 }
 // WebView2 can pre-open loopback connections without a request. Do not
 // block other tabs, update verification or readers on an idle socket.
 // Header parsing and command dispatch still run on a single owner thread.
 internal sealed class HeaderQueue : IDisposable {
  sealed class Pending {
   public TcpClient Client;
   public readonly Stopwatch Age=Stopwatch.StartNew();
  }
  readonly System.Collections.Generic.List<Pending> waiting=new System.Collections.Generic.List<Pending>();
  readonly byte[] bytes=new byte[16384];
  internal bool HasPeers {get{return waiting.Count!=0;}}
  internal TcpClient Next(TcpListener listener){
   try{
    for(int i=0;i<8&&waiting.Count<24&&listener.Pending();i++)
     waiting.Add(new Pending{Client=listener.AcceptTcpClient()});
   }catch(SocketException){}
   for(int i=0;i<waiting.Count;i++){
    var candidate=waiting[i];
    var peer=candidate.Client;
    try{
     if(candidate.Age.ElapsedMilliseconds<2500){
      var socket=peer.Client;
      if(!socket.Poll(0,SelectMode.SelectRead))continue;
      int n=socket.Receive(bytes,0,bytes.Length,SocketFlags.Peek);
      for(int at=3;at<n;at++){
       if(bytes[at]==10&&bytes[at-1]==13&&bytes[at-2]==10&&bytes[at-3]==13){
        waiting.RemoveAt(i);
        return peer;
       }
      }
      if(n>0&&n<bytes.Length)continue;
     }
    }catch(SocketException){}catch(ObjectDisposedException){}
    waiting.RemoveAt(i--);
    peer.Dispose();
   }
   return null;
  }
  public void Dispose(){
   foreach(var item in waiting)item.Client.Dispose();
   waiting.Clear();
  }
 }
 static bool CheckQueue(TcpListener listener,int port,string host){
  using(var q=new HeaderQueue())
  using(var idle=new TcpClient())
  using(var partial=new TcpClient())
  using(var ready=new TcpClient()){
   idle.Connect(IPAddress.Loopback,port);
   partial.Connect(IPAddress.Loopback,port);
   byte[] first=Encoding.ASCII.GetBytes("GET /test/package HTTP/1.1\r\nHost: "+host+"\r\n");
   partial.GetStream().Write(first,0,first.Length);
   ready.Connect(IPAddress.Loopback,port);
   var bytes=Encoding.ASCII.GetBytes("POST /test/battle/poll HTTP/1.1\r\nHost: "+host+"\r\nOrigin: http://"+host+"\r\nContent-Length: 0\r\nX-PokePulse-Battle: en|200,6900,4200,2600\r\n\r\n");
   ready.GetStream().Write(bytes,0,bytes.Length);
   for(int step=0;step<2;step++){
    if(step==1)partial.GetStream().Write(new byte[]{13,10},0,2);
    TcpClient client=null;
    var time=Stopwatch.StartNew();
    while(time.ElapsedMilliseconds<1100&&(client=q.Next(listener))==null)System.Threading.Thread.Sleep(10);
    using(client){
     if(client==null||!client.Client.RemoteEndPoint.Equals((step==0?ready:partial).Client.LocalEndPoint))return false;
     if(step==0){
      var test=new byte[bytes.Length];
      int n=client.GetStream().Read(test,0,test.Length);
      BattleCapture.Request req;
      if(!BattleCapture.Authorized(host,"/test/",Encoding.ASCII.GetString(test,0,n),out req))return false;
     }else{
      bool asyncReply;
      if(!Respond(client,host,"/test/",out asyncReply))return false;
     }
    }
   }
   return q.HasPeers;
  }
 }
 static bool Respond(TcpClient peer,string host,string route,out bool responding,DiscordPresence discord=null,BattleCapture battle=null,AutoLaunch startup=null){
  responding=false;
  var stream=peer.GetStream();
  var header=new StringBuilder();
  var limit=Stopwatch.StartNew();
  while(header.Length<16384 && limit.ElapsedMilliseconds<2500){
   int c=stream.ReadByte();if(c<0)return false;
   header.Append((char)c);
   int len=header.Length;
   if(c==10 && len>=4 && header[len-2]==13 && header[len-3]==10 && header[len-4]==13)break;
  }
  string h=header.ToString();
  if(!h.EndsWith("\r\n\r\n"))return false;
  string pageId;
  int sequence;
  bool active;
  if(startup!=null&&AutoLaunch.PageRequest(host,route,h,out pageId,out sequence,out active)){
   startup.PageState(pageId,sequence,active);
   Reply(stream,"204 No Content","");
   return true;
  }
  int setting;
  bool value;
  if(startup!=null&&AutoLaunch.Request(host,route,h,out setting,out value)){
   string error=setting<0?null:startup.Change(setting,value);
   Reply(stream,error==null?"200 OK":"409 Conflict",startup.Status(error));
   return true;
  }
  BattleCapture.Request request;
  if(battle!=null && BattleCapture.Authorized(host,route,h,out request)){
   Task<string> answer=battle.Poll(request);
   if(answer.IsCompleted)Reply(stream,"200 OK",answer.GetAwaiter().GetResult());
   else{responding=true;ReplyBattle(peer,stream,answer);}
   return true;
  }
  if(startup!=null&&h.StartsWith("POST "+route+"open-desktop HTTP/1.1\r\n",StringComparison.Ordinal)&&
     h.Contains("\r\nOrigin: http://"+host+"\r\n")&&h.Contains("\r\nHost: "+host+"\r\n")&&
     (h.IndexOf("\r\nX-PokePulse-Desktop: open\r\n",StringComparison.OrdinalIgnoreCase)>=0||
      h.IndexOf("\r\nX-PokePulse-Desktop: transfer\r\n",StringComparison.OrdinalIgnoreCase)>=0)&&
     h.IndexOf("\r\nContent-Length: 0\r\n",StringComparison.OrdinalIgnoreCase)>=0){
   if(h.IndexOf("\r\nX-PokePulse-Desktop: transfer\r\n",StringComparison.OrdinalIgnoreCase)>=0){
    // Explicit one-time export in the former storage profile. Never read browser files.
    string edge=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),@"Microsoft\Edge\Application\msedge.exe");
    string target="http://"+host+route+"#transfer";
    try{using(var process=File.Exists(edge)?Process.Start(edge,"\""+target+"\""):Process.Start(target)){}}
    catch{Reply(stream,"409 Conflict","");return true;}
   }else if(!Desktop.Activate(route.Split('/')[2]))OpenApp("http://"+host+route);
   Reply(stream,"204 No Content","");return true;
  }
  string session,section;
  if(discord!=null && DiscordPresence.Authorized(host,route,h,out session,out section)){
   var data=Encoding.ASCII.GetBytes(discord.Update(session,section));
   var head=Encoding.ASCII.GetBytes("HTTP/1.1 200 OK\r\nConnection: close\r\nCache-Control: no-store\r\nContent-Type: text/plain\r\nX-Content-Type-Options: nosniff\r\nContent-Length: "+data.Length+"\r\n\r\n");
   stream.Write(head,0,head.Length);stream.Write(data,0,data.Length);
   return true;
  }
  if(h.StartsWith("GET "+route+"package HTTP/1.1\r\n",StringComparison.Ordinal)&&
     h.IndexOf("\r\nHost: "+host+"\r\n",StringComparison.OrdinalIgnoreCase)>=0){
   Reply(stream,"200 OK",AppUpdates.Status());return true;
  }
  string tag,digest;
  if(AppUpdates.Authorized(host,route,h,out tag,out digest)){
   Reply(stream,AppUpdates.Begin(tag,digest)?"202 Accepted":"409 Conflict","");
   return true;
  }
  bool app=h.StartsWith("GET "+route+" HTTP/1.1\r\n",StringComparison.Ordinal);
  bool ping=h.StartsWith("GET "+route+"keep HTTP/1.1\r\n",StringComparison.Ordinal);
  bool ok=(app||ping)&&h.IndexOf("\r\nHost: "+host+"\r\n",StringComparison.OrdinalIgnoreCase)>=0;
  if(ok&&app&&startup!=null)startup.PageSeen();
  string status=!ok?"404 Not Found":app?"200 OK":"204 No Content";
  long size=ok&&app?PageSize():0;
  byte[] bytes=Encoding.ASCII.GetBytes("HTTP/1.1 "+status+"\r\nConnection: close\r\nCache-Control: no-store\r\nContent-Type: text/html; charset=utf-8\r\nX-Frame-Options: DENY\r\nX-Content-Type-Options: nosniff\r\nContent-Length: "+size+"\r\n\r\n");
  stream.Write(bytes,0,bytes.Length);
  if(size>0)using(var file=Page())file.CopyTo(stream);
  return ok;
 }
 static async void ReplyBattle(TcpClient peer,NetworkStream stream,Task<string> answer){
  using(peer){
   try{Reply(stream,"200 OK",await answer.ConfigureAwait(false));}
   catch(IOException){}catch(SocketException){}catch(ObjectDisposedException){}
  }
 }
 static void Reply(NetworkStream stream,string code,string json){
  var data=Encoding.UTF8.GetBytes(json);
  var head=Encoding.ASCII.GetBytes("HTTP/1.1 "+code+"\r\nConnection: close\r\nCache-Control: no-store\r\nContent-Type: application/json\r\nX-Content-Type-Options: nosniff\r\nContent-Length: "+data.Length+"\r\n\r\n");
  stream.Write(head,0,head.Length);stream.Write(data,0,data.Length);
 }
 static int CheckPage(){
  var listener=new TcpListener(IPAddress.Loopback,0);
  try{
   listener.Start();
   int port=((IPEndPoint)listener.LocalEndpoint).Port;
   string host="127.0.0.1:"+port;
   if(!CheckQueue(listener,port,host))return 13;
   foreach(var path in new[]{"/test/","/test/keep","/test/package","/other"}){
    var receiving=Task.Run(()=>{using(var c=listener.AcceptTcpClient()){bool responding;return Respond(c,host,"/test/",out responding);}});
    using(var client=new WebClient()){
     client.Proxy=null;
     try{
      var bytes=client.DownloadData("http://"+host+path);
      if(path=="/test/"&&!MatchesPage(bytes))return 9;
      if(path=="/test/package"){if(Encoding.UTF8.GetString(bytes)!=AppUpdates.Status())return 10;}
      else if(path=="/other"||bytes.Length!=(path=="/test/"?PageSize():0))return 5;
     }catch(WebException ex){if(path!="/other"||ex.Response==null||((HttpWebResponse)ex.Response).StatusCode!=HttpStatusCode.NotFound)return 6;}
    }
    if(receiving.Result!=(path!="/other"))return 7;
   }
   return 0;
  }catch{return 8;}finally{listener.Stop();}
 }
 static async Task<T> Win<T>(Windows.Foundation.IAsyncOperation<T> op){ for(int i=0;i<500;i++){ if(op.Status!=Windows.Foundation.AsyncStatus.Started)return op.GetResults();await Task.Delay(20); } throw new TimeoutException(); }
 public static async Task<string> Recognize(Bitmap img){
  var engine=OcrEngine.TryCreateFromUserProfileLanguages();
  if(engine==null)throw new InvalidOperationException("Windows OCR language unavailable. Type the name instead.");
  return await Recognize(img,engine,false);
 }
 internal static async Task<string> Recognize(Bitmap img,OcrEngine engine,bool preserveLines){
  using(var stream=new InMemoryRandomAccessStream()){
   using(var ms=new MemoryStream()){
    img.Save(ms,ImageFormat.Png);
    using(var writer=new DataWriter(stream)){writer.WriteBytes(ms.ToArray());await Win<uint>(writer.StoreAsync());writer.DetachStream();}
   }
   stream.Seek(0);
   var decoder=await Win<Windows.Graphics.Imaging.BitmapDecoder>(Windows.Graphics.Imaging.BitmapDecoder.CreateAsync(stream));
   using(var bitmap=await Win<SoftwareBitmap>(decoder.GetSoftwareBitmapAsync(BitmapPixelFormat.Bgra8,BitmapAlphaMode.Premultiplied))){
    var result=await Win<OcrResult>(engine.RecognizeAsync(bitmap));
    if(!preserveLines)return result.Text.Trim();
    var text=new StringBuilder();
    foreach(var line in result.Lines){
     if(text.Length>0)text.Append('\n');
     text.Append(line.Text);
    }
    return text.ToString().Trim();
   }
  }
 }
}
class Selection:Form {
 Point start;bool drawing=false;public Rectangle Selected;
 public Selection(){
  FormBorderStyle=FormBorderStyle.None;StartPosition=FormStartPosition.Manual;Bounds=SystemInformation.VirtualScreen;
  BackColor=Color.Black;Opacity=.28;ShowInTaskbar=false;TopMost=true;KeyPreview=true;Cursor=Cursors.Cross;DoubleBuffered=true;
  KeyDown+=(o,e)=>{if(e.KeyCode==Keys.Escape)DialogResult=DialogResult.Cancel;};
  MouseDown+=(o,e)=>{if(e.Button!=MouseButtons.Left){DialogResult=DialogResult.Cancel;return;}drawing=true;start=e.Location;};
  MouseMove+=(o,e)=>{if(!drawing)return;Selected=Rectangle.FromLTRB(Math.Min(start.X,e.X),Math.Min(start.Y,e.Y),Math.Max(start.X,e.X),Math.Max(start.Y,e.Y));Invalidate();};
  MouseUp+=(o,e)=>{if(!drawing)return;drawing=false;
   if(Selected.Width<6||Selected.Height<6)Selected=Rectangle.Intersect(ClientRectangle,new Rectangle(e.X-115,e.Y-18,230,36));
   Selected=RectangleToScreen(Selected);DialogResult=DialogResult.OK;};
 }
 protected override void OnPaint(PaintEventArgs e){base.OnPaint(e);if(drawing)e.Graphics.DrawRectangle(new Pen(Color.White,4),Selected);}
}
class Lookup:Form {
 TextBox name;Label note;Button capture;
 Button ActionButton(string label,int x,int y,int w){
  var b=new Button{Text=label,Left=x,Top=y,Height=36,Width=w,BackColor=Color.FromArgb(91,66,186),ForeColor=Color.White,FlatStyle=FlatStyle.Flat};
  b.FlatAppearance.BorderSize=0;Controls.Add(b);return b;
 }
 void ShowGuide(){
  using(var guide=new Form()){
   guide.Text="WikiLens";guide.Font=Font;guide.BackColor=BackColor;guide.ForeColor=ForeColor;
   guide.StartPosition=FormStartPosition.CenterParent;guide.FormBorderStyle=FormBorderStyle.FixedDialog;
   guide.MinimizeBox=false;guide.MaximizeBox=false;guide.ClientSize=new Size(404,245);
   var heading=new Label{Left=18,Top=18,Width=266,Height=38,ForeColor=Color.LightSteelBlue};
   var body=new Label{Left=18,Top=65,Width=368,Height=119};
   var lang=new Button{Left=285,Top=12,Width=101,Height=33};
   var skip=new Button{Left=18,Top=191,Width=86,Height=36,DialogResult=DialogResult.Cancel};
   var back=new Button{Left=146,Top=191,Width=98,Height=36};
   var next=new Button{Left=252,Top=191,Width=134,Height=36};
   foreach(var button in new[]{lang,skip,back,next}){
    button.FlatStyle=FlatStyle.Flat;button.BackColor=Color.FromArgb(91,66,186);button.ForeColor=Color.White;
   }
   guide.Controls.AddRange(new Control[]{heading,body,lang,skip,back,next});
   guide.CancelButton=skip;guide.AcceptButton=next;
   var steps=new[]{
    new[]{"Select the name","Selecciona el nombre","Choose Select visible name, then drag around only the name on your desktop. Avoid private text. Esc cancels. You can also type directly in the box.","Pulsa Select visible name y marca solo el nombre en el escritorio. Evita datos privados. Esc cancela. También puedes escribir el nombre en el cuadro."},
    new[]{"Review the text","Revisa el texto","Windows reads the selected text locally. Verify spelling and correct any errors before continuing. A picture without a printed name cannot be recognized.","Windows lee el texto seleccionado en tu equipo. Revisa la ortografía y corrige errores. No se puede reconocer una imagen sin texto."},
    new[]{"Choose where to search","Elige dónde buscar","Use Copy and paste into PokePulse with Ctrl + K for an offline lookup. Search public wiki opens your browser and sends the name to a public website.","Usa Copy y pega en PokePulse con Ctrl + K para buscar sin conexión. Search public wiki abre el navegador y envía el nombre a una web pública."}
   };
   int i=0,l=0;
   Action paint=()=>{
    heading.Text=(i+1)+" / "+steps.Length+"   "+steps[i][l];body.Text=steps[i][l+2];
    lang.Text=l==0?"Español":"English";skip.Text=l==0?"Skip":"Omitir";back.Text=l==0?"Back":"Atrás";
    back.Enabled=i>0;next.Text=i==steps.Length-1?(l==0?"Finish":"Finalizar"):(l==0?"Next":"Siguiente");
   };
   lang.Click+=(o,e)=>{l=1-l;paint();};
   back.Click+=(o,e)=>{if(i>0)i--;paint();};
   next.Click+=(o,e)=>{if(i==steps.Length-1)guide.Close();else{i++;paint();}};
   paint();guide.ShowDialog(this);
  }
 }
 public Lookup(){
  Text="PokePulse   /   Wiki lens";TopMost=true;BackColor=Color.FromArgb(18,21,35);ForeColor=Color.White;Font=new Font("Segoe UI",10);
  StartPosition=FormStartPosition.CenterScreen;FormBorderStyle=FormBorderStyle.FixedToolWindow;ClientSize=new Size(360,262);
  var guide=ActionButton("WikiLens tutorial",15,213,330);
  guide.Click+=(o,e)=>ShowGuide();
  note=new Label{Left=15,Top=11,Width=330,Height=48,Text="Select a visible name, then click or drag around it. Esc cancels. Recognition stays local."};Controls.Add(note);
  capture=ActionButton("Select visible name",15,60,330);
  name=new TextBox{Left=15,Top=106,Width=330,MaxLength=90};Controls.Add(name);
  var copy=ActionButton("Copy",15,142,85);
  var open=ActionButton("Search public wiki",110,142,235);
  Controls.Add(new Label{Text="Check the text before opening the online wiki.",Left=15,Top=182,Width=340,ForeColor=Color.LightSteelBlue,Font=new Font("Segoe UI",9)});
  copy.Click+=(o,e)=>{if(name.Text.Trim().Length>0)try{Clipboard.SetText(name.Text.Trim());note.Text="Copied. Paste into PokePulse search for offline results.";}catch{note.Text="Select text and press Ctrl+C instead.";}};
  open.Click+=(o,e)=>{if(name.Text.Trim().Length>0)try{Process.Start("https://pokemmo.shoutwiki.com/wiki/Special:Search?search="+Uri.EscapeDataString(name.Text.Trim()));}catch{note.Text="No default browser. Copy the text instead.";}};
  capture.Click+=async(o,e)=>{
   capture.Enabled=false;name.Clear();Hide();
   try{
    Rectangle rect;
    using(var selection=new Selection()){if(selection.ShowDialog()!=DialogResult.OK)return;rect=selection.Selected;}
    if(rect.Width>1500||rect.Height>300||rect.Width<4||rect.Height<4){note.Text="Choose a small region containing a name only.";return;}
    await Task.Delay(160);
    using(var bmp=new Bitmap(rect.Width,rect.Height)){
     using(var g=Graphics.FromImage(bmp))g.CopyFromScreen(rect.Location,Point.Empty,rect.Size);
     using(var large=new Bitmap(bmp,rect.Width*2,rect.Height*2)){
      name.Text=await PokePulse.Recognize(large);
      note.Text=name.Text.Length==0?"No text found. Drag around the name or type it.":"Check the recognized name below. Edit it if needed.";
     }
    }
   }catch{note.Text="Windows OCR unavailable. Type a name below.";}
   finally{Show();Activate();capture.Enabled=true;name.Focus();name.SelectAll();}
  };
 }
}
