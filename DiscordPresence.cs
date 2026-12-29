using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Pipes;
using System.Security.Principal;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

// Local Discord desktop RPC. Only a public application ID belongs here.
// No bot, OAuth login, network listener or Discord credentials are required.
internal sealed class DiscordPresence : IDisposable {
    const string ApplicationId = "1583612109764300865";
    // Use the versioned PNG from the project. No per-install asset upload.
    const string Image = "https://raw.githubusercontent.com/tntkachingg/PokePulse/V1.3/PokePulse-discord.png";
    static readonly Dictionary<string,string> Sections = new Dictionary<string,string> {
        {"home","Viewing the dashboard"}, {"journey","Planning a route"}, {"general","Using PokePulse"},
        {"collection","Tracking Pokédex progress"}, {"training","Planning EV training"}, {"reruns","Planning gym reruns"},
        {"vision","Using PulseVision"}, {"box","Organizing boxes"}, {"market","Reviewing market listings"},
        {"shiny","Shiny hunting"}, {"breeding","Planning a breeding project"},
        {"builds","Reviewing Pokémon builds"}, {"dex","Exploring the Pokédex"},
        {"find","Using the Pokémon finder"}, {"team","Planning a team"},
        {"guide","Reading the field guide"}, {"types","Comparing type matchups"},
        {"wiki","Browsing the Wiki"}, {"places","Exploring locations"}, {"calc","Using calculators"},
        {"timers","Tracking timers"}, {"studio","Using Mod studio"},
        {"battle","Using BattleLens"}, {"settings","Adjusting settings"}
    };
    // The renderer supplies short identifiers. Only the packaged catalog can
    // supply strings for Discord, even if a page sends a malformed request.
    static readonly Dictionary<string,Dictionary<string,string>> Catalog = LoadCatalog();
    static Dictionary<string,Dictionary<string,string>> LoadCatalog(){
        using(var resource=typeof(DiscordPresence).Assembly.GetManifestResourceStream("Presence.json"))
        using(var reader=new StreamReader(resource,Encoding.UTF8)){
            return new JavaScriptSerializer().Deserialize<Dictionary<string,Dictionary<string,string>>>(reader.ReadToEnd());
        }
    }
    static bool Display(string code,out string details,out string state){
        state="PokeMMO companion";
        if(Sections.TryGetValue(code,out details))return true;
        if(code.Length>100||!code.StartsWith("live.",StringComparison.Ordinal))return false;
        string[] parts=code.Split('.');
        if(parts.Length<2||parts.Length>3||!Catalog["activities"].TryGetValue(parts[1],out details))return false;
        state="PokeMMO";
        return parts.Length==2||Catalog["places"].TryGetValue(parts[2],out state);
    }
    static bool Known(string code){string details,state;return Display(code,out details,out state);}
    readonly string clientId,testPipe;
    internal DiscordPresence() : this(ApplicationId,null) {}
    private DiscordPresence(string id,string pipeName){clientId=id;testPipe=pipeName;}
    bool Configured { get { return Regex.IsMatch(clientId,@"\A[1-9][0-9]{16,19}\z"); } }

    internal static bool Authorized(string host,string route,string header,out string session,out string section){
        session=section=null;
        string prefix="POST "+route+"discord/";
        if(!header.StartsWith(prefix,StringComparison.Ordinal)||!header.EndsWith("\r\n\r\n"))return false;
        int end=header.IndexOf(" HTTP/1.1\r\n",StringComparison.Ordinal);
        if(end<=prefix.Length)return false;
        var parts=header.Substring(prefix.Length,end-prefix.Length).Split('/');
        if(parts.Length!=2||!Regex.IsMatch(parts[0],@"\A[0-9a-f]{24}\z"))return false;
        string code=parts[1];
        if(!Known(code)&&code!="close"&&code!="off"&&code!="keep"&&code!="status")return false;
        bool origin=false,server=false;
        foreach(string line in header.Split(new[]{"\r\n"},StringSplitOptions.RemoveEmptyEntries)){
            int colon=line.IndexOf(':');if(colon<0)continue;
            string key=line.Substring(0,colon).ToLowerInvariant(),val=line.Substring(colon+1).Trim();
            if(key=="origin"){if(origin||val!="http://"+host)return false;origin=true;}
            if(key=="host"){if(server||val!=host)return false;server=true;}
            if(key=="transfer-encoding"||(key=="content-length"&&val!="0"))return false;
        }
        session=parts[0];section=code;
        return origin&&server;
    }

    sealed class Window { public string Section; public long Seen,Order; }
    readonly Dictionary<string,Window> windows=new Dictionary<string,Window>();
    readonly Dictionary<string,long> closed=new Dictionary<string,long>();
    const long LeaseMilliseconds=100000;
    readonly Stopwatch clock=Stopwatch.StartNew();
    readonly AutoResetEvent changed=new AutoResetEvent(false);
    long order,start;
    Thread worker;
    volatile bool stopping;
    volatile string status="waiting";

    internal string Update(string session,string code){
        if(!Configured)return "setup";
        lock(windows){
            if(code=="status")return windows.Count==0?"off":status;
            long seen=clock.ElapsedMilliseconds;
            if(code=="off")windows.Clear();
            else if(code=="close"){
                windows.Remove(session);
                // Keep the close long enough to reject activity sent before pagehide.
                foreach(var id in new List<string>(closed.Keys))
                    if(seen-closed[id]>LeaseMilliseconds)closed.Remove(id);
                closed[session]=seen;
            }
            else if(code=="keep"){
                Window w;
                if(windows.TryGetValue(session,out w)&&!w.Section.StartsWith("live.",StringComparison.Ordinal))w.Seen=seen;
            }else if(Known(code)&&!closed.ContainsKey(session)){
                if(windows.Count==0){
                    start=DateTimeOffset.UtcNow.ToUnixTimeSeconds();
                    status="waiting";
                }
                windows[session]=new Window{Section=code,Seen=seen,Order=++order};
                if(worker==null){
                    worker=new Thread(Run){IsBackground=true,Name="PokePulse Discord"};
                    worker.Start();
                }
            }
            changed.Set();
            return windows.Count==0?"off":status;
        }
    }
    string Current(out long since){
        lock(windows){
            Window last=null;
            foreach(string k in new List<string>(windows.Keys)){
                var w=windows[k];
                if(clock.ElapsedMilliseconds-w.Seen>LeaseMilliseconds)windows.Remove(k);
                else if(last==null||last.Order<w.Order)last=w;
            }
            since=start;
            if(stopping||last==null)return null;
            // A paused web view or a hanging capture may stop refreshing the location.
            if(last.Section.StartsWith("live.",StringComparison.Ordinal)&&clock.ElapsedMilliseconds-last.Seen>=11000)return "general";
            return last.Section;
        }
    }
    public void Dispose(){
        stopping=true;changed.Set();
        if(worker==null||worker.Join(3500))changed.Dispose();
    }

    // Discord IPC frames use little-endian 32-bit op and length fields.
    sealed class Frame { public int Op; public byte[] Bytes; }
    static async Task<byte[]> ReadBytes(Stream stream,int count){
        byte[] bytes=new byte[count];
        for(int pos=0;pos<count;){
            int n=await stream.ReadAsync(bytes,pos,count-pos).ConfigureAwait(false);
            if(n==0)throw new EndOfStreamException();
            pos+=n;
        }
        return bytes;
    }
    static async Task<Frame> ReadFrame(Stream stream){
        var h=await ReadBytes(stream,8).ConfigureAwait(false);
        int length=BitConverter.ToInt32(h,4);
        if(length<0||length>65536)throw new InvalidDataException();
        return new Frame{Op=BitConverter.ToInt32(h,0),Bytes=await ReadBytes(stream,length).ConfigureAwait(false)};
    }
    static byte[] Encode(object body){return Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(body));}
    static void Send(Stream s,int op,byte[] body){
        var b=new byte[8+body.Length];
        BitConverter.GetBytes(op).CopyTo(b,0);
        BitConverter.GetBytes(body.Length).CopyTo(b,4);
        body.CopyTo(b,8);
        if(!s.WriteAsync(b,0,b.Length).Wait(2000))throw new TimeoutException();
    }
    static Dictionary<string,object> Parse(Frame f){
        if(f.Op!=1)throw new IOException();
        return new JavaScriptSerializer{RecursionLimit=20}.Deserialize<Dictionary<string,object>>(Encoding.UTF8.GetString(f.Bytes));
    }
    static string Field(Dictionary<string,object> data,string key){
        object v;return data.TryGetValue(key,out v)?v as string:null;
    }
    static byte[] Activity(string section,long since,string nonce){
        object activity=null;
        string details,state;
        if(section!=null&&Display(section,out details,out state))activity=new {
            type=0,details=details,state=state,
            timestamps=new {start=since},assets=new {large_image=Image,large_text="PokePulse"}
        };
        return Encode(new {cmd="SET_ACTIVITY",args=new {pid=Process.GetCurrentProcess().Id,activity},nonce});
    }
    sealed class Rejected : IOException {}
    sealed class Client : IDisposable {
        readonly NamedPipeClientStream pipe;
        Task<Frame> pending;
        public Client(string name){
            pipe=new NamedPipeClientStream(".",name,PipeDirection.InOut,PipeOptions.Asynchronous,TokenImpersonationLevel.Identification);
            try{pipe.Connect(100);}catch{pipe.Dispose();throw;}
        }
        public void Dispose(){pipe.Dispose();}
        Dictionary<string,object> Receive(){
            var f=pending.GetAwaiter().GetResult();
            pending=ReadFrame(pipe);
            if(f.Op==3){Send(pipe,4,f.Bytes);return null;}
            if(f.Op==2)throw new Rejected();
            var data=Parse(f);
            if(Field(data,"evt")=="ERROR")throw new Rejected();
            return data;
        }
        void Expect(string nonce){
            var wait=Stopwatch.StartNew();
            while(wait.ElapsedMilliseconds<3000&&pending.Wait((int)Math.Max(1,3000-wait.ElapsedMilliseconds))){
                var data=Receive();
                if(data==null)continue;
                if(nonce==null?Field(data,"evt")=="READY":Field(data,"cmd")=="SET_ACTIVITY"&&Field(data,"nonce")==nonce)return;
            }
            throw new TimeoutException();
        }
        public void Connect(string id){
            Send(pipe,0,Encode(new {v=1,client_id=id}));
            pending=ReadFrame(pipe);
            Expect(null);
        }
        public void Poll(){if(pending.IsCompleted)Receive();}
        public void Publish(string section,long since){
            var nonce=Guid.NewGuid().ToString("N");
            Send(pipe,1,Activity(section,since,nonce));
            if(section!=null)Expect(nonce);
        }
    }
    static Client Open(){
        for(int i=0;i<10;i++){
            try{return new Client("discord-ipc-"+i);}
            catch(TimeoutException){}catch(IOException){}catch(UnauthorizedAccessException){}
        }
        throw new IOException();
    }
    void Run(){
        Client client=null;
        string sent=null;
        long nextTry=0,nextSend=0,lastStart=0;
        while(true){
            long since;
            string wanted=Current(out since);
            try{
                if(wanted==null){
                    if(client!=null){
                        try{client.Publish(null,0);}finally{client.Dispose();client=null;}
                    }
                    sent=null;nextTry=0;
                    if(stopping)return;
                    changed.WaitOne();
                    continue;
                }
                if(client==null&&clock.ElapsedMilliseconds>=nextTry){
                    client=testPipe==null?Open():new Client(testPipe);
                    client.Connect(clientId);
                    sent=null;
                }
                if(client!=null){
                    client.Poll();
                    if((wanted!=sent||since!=lastStart)&&clock.ElapsedMilliseconds>=nextSend){
                        if(Current(out since)!=wanted)continue;
                        client.Publish(wanted,since);
                        sent=wanted;lastStart=since;status="active";
                        nextSend=clock.ElapsedMilliseconds+5000;
                    }
                }
            }catch(Exception e){
                if(client!=null){client.Dispose();client=null;}
                status=e is Rejected?"rejected":"waiting";
                nextTry=clock.ElapsedMilliseconds+10000;
            }
            if(stopping&&client==null)return;
            changed.WaitOne(500);
        }
    }

    // Manual diagnostic for the installed desktop app. Only request READY.
    // Never set activity or retain the account information in the reply.
    internal static int CheckConnection(){
        try{
            using(var client=Open())client.Connect(ApplicationId);
            return 0;
        }catch(Rejected){return 51;}
        catch(TimeoutException){return 52;}
        catch(IOException){return 53;}
        catch(Exception){return 54;}
    }

    // Exercise both sides on an isolated test pipe, never on a Discord account.
    internal static int Check(){
        try{
            if(!new Regex(@"\A[1-9][0-9]{16,19}\z").IsMatch(ApplicationId))return 49;
            string host="127.0.0.1:50665",route="/test/",s,c;
            string header="POST /test/discord/123456789012345678901234/dex HTTP/1.1\r\nHost: "+host+"\r\nOrigin: http://"+host+"\r\nContent-Length: 0\r\n\r\n";
            if(!Authorized(host,route,header,out s,out c)||c!="dex")return 41;
            foreach(var bad in new[]{header.Replace("/dex","/Pikachu"),header.Replace("POST","GET"),header.Replace("Origin: http","Origin: https"),header.Replace("Host: 127","Host: 128"),header.Replace(route,"/wrong/"),header.Replace("Length: 0","Length: 7")})
                if(Authorized(host,route,bad,out s,out c))return 42;
            foreach(string code in Sections.Keys){
                if(!Authorized(host,route,header.Replace("/dex","/"+code),out s,out c)||c!=code)return 48;
            }
            const string live="live.wild.Kanto-route12";
            if(!Authorized(host,route,header.Replace("/dex","/"+live),out s,out c)||c!=live)return 51;
            string detail,place;
            if(!Display("live.play",out detail,out place)||place!="PokeMMO"||detail!="Playing PokeMMO")return 52;
            foreach(string bad in new[]{"live.","live.wild.","live.user","live.wild.Kanto-route12.chat","live.wild.username","live.play.a%20b","live.__proto__"})
                if(Authorized(host,route,header.Replace("/dex","/"+bad),out s,out c))return 53;
            using(var stale=new DiscordPresence(ApplicationId,null)){
                long since;
                stale.windows["a"]=new Window{Section=live,Seen=-12000};
                stale.Update("a","keep");
                if(stale.Current(out since)!="general")return 54;
            }
            var name="pokepulse-test-"+Guid.NewGuid().ToString("N");
            const string testId="123456789012345678";
            using(var server=new NamedPipeServerStream(name,PipeDirection.InOut,1,PipeTransmissionMode.Byte,PipeOptions.Asynchronous)){
                var test=Task.Run(()=>{
                    server.WaitForConnection();
                    Frame f=ReadFrame(server).Result;
                    if(f.Op!=0||Encoding.UTF8.GetString(f.Bytes)!=Encoding.UTF8.GetString(Encode(new{v=1,client_id=testId})))throw new InvalidDataException();
                    Send(server,3,Encode(new{ping=1}));
                    if(ReadFrame(server).Result.Op!=4)throw new InvalidDataException();
                    Send(server,1,Encode(new{evt="READY"}));
                    var message=Parse(ReadFrame(server).Result);
                    string nonce=Field(message,"nonce");
                    var payload=(Dictionary<string,object>)message["args"];
                    var a=(Dictionary<string,object>)payload["activity"];
                    if(Field(message,"cmd")!="SET_ACTIVITY"||String.IsNullOrEmpty(nonce)||a.Count!=5||Field(a,"details")!="Battling a wild Pokémon"||Field(a,"state")!="Route 12 · Kanto"||
                       Field((Dictionary<string,object>)a["assets"],"large_image")!=Image||
                       Math.Abs(Convert.ToInt64(((Dictionary<string,object>)a["timestamps"])["start"])-DateTimeOffset.UtcNow.ToUnixTimeSeconds())>10)throw new InvalidDataException();
                    Send(server,1,Encode(new{cmd="SET_ACTIVITY",nonce}));
                    var clear=Parse(ReadFrame(server).Result);
                    if(((Dictionary<string,object>)clear["args"])["activity"]!=null)throw new InvalidDataException();
                });
                using(var bridge=new DiscordPresence(testId,name)){
                    if(bridge.Update("a","status")!="off"||bridge.worker!=null)return 45;
                    bridge.Update("a",live);
                    if(!SpinWait.SpinUntil(()=>bridge.Update("a","status")=="active",4000))return 46;
                    bridge.Update("b",live);
                    if(bridge.Update("a","close")!="active")return 47;
                    if(bridge.Update("b","close")!="off"||!test.Wait(3000))return 43;
                    if(bridge.Update("b","home")!="off"||bridge.Update("a",live)!="off")return 50;
                }
            }
            return 0;
        }catch{return 44;}
    }
}
