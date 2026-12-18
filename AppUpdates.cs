using System;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;

// The only installable asset is the self-contained Project065.html from our latest stable release.
// The launcher, WikiLens and game files are never overwritten or executed by this updater.
static class AppUpdates {
 const string Repo="tntkachingg/Project-065";
 const string Api="https://api.github.com/repos/"+Repo+"/releases/latest";
 const string Downloads="https://github.com/"+Repo+"/releases/download/";
 const int Limit=128*1024*1024;
 static readonly Version Bundled=new Version(1,1,0);
 static readonly string Store=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Project065","updates");
 static byte[] active;
 static Version current=Bundled;
 static readonly Regex Tag=new Regex(@"\A[Vv]?(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})(?:\.(0|[1-9][0-9]{0,5}))?\z");
 static readonly Regex Hash=new Regex(@"\A[0-9a-f]{64}\z");
 internal static Stream Cached(){return active==null?null:new MemoryStream(active,false);}
 static Version Parse(string tag){
  Match m=Tag.Match(tag??"");
  if(!m.Success)throw new InvalidDataException();
  return new Version(Int32.Parse(m.Groups[1].Value),Int32.Parse(m.Groups[2].Value),m.Groups[3].Success?Int32.Parse(m.Groups[3].Value):0);
 }
 static string Digest(byte[] bytes){
  using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-","").ToLowerInvariant();
 }
 static void Verify(string tag,string digest,byte[] bytes){
  if(Parse(tag)<=current||!Hash.IsMatch(digest)||bytes.Length<1||bytes.Length>Limit||Digest(bytes)!=digest)
   throw new InvalidDataException();
  string head=Encoding.UTF8.GetString(bytes,0,Math.Min(4096,bytes.Length));
  if(!head.StartsWith("<!doctype html>",StringComparison.OrdinalIgnoreCase)||
     !head.Contains("<title>Project 065 V"+tag.TrimStart('V','v')+" · PokeMMO companion</title>"))throw new InvalidDataException();
 }
 static void Activate(string directory,string tag,string hash,byte[] payload){
  Verify(tag,hash,payload);
  Directory.CreateDirectory(directory);
  string path=Path.Combine(directory,"current.dat");
  string temp=Path.Combine(directory,Guid.NewGuid().ToString("N")+".part");
  try{
   using(var file=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None))
   using(var writer=new BinaryWriter(file)){
    writer.Write(tag);writer.Write(hash);writer.Write(payload);writer.Flush();file.Flush(true);
   }
   if(File.Exists(path))File.Replace(temp,path,null);else File.Move(temp,path);
   active=payload;current=Parse(tag);
  }finally{if(File.Exists(temp))File.Delete(temp);}
 }
 static void Load(string directory){
  try{
   using(var stream=File.OpenRead(Path.Combine(directory,"current.dat")))
   using(var reader=new BinaryReader(stream)){
    if(stream.Length>Limit+128)return;
    string tag=reader.ReadString(),digest=reader.ReadString();
    if(Parse(tag)<=current)return;
    byte[] bytes=reader.ReadBytes((int)(stream.Length-stream.Position));
    Verify(tag,digest,bytes);
    active=bytes;current=Parse(tag);
   }
  }catch(Exception){/* Invalid or missing cache leaves the bundled page available offline. */}
 }
 internal static void Load(){Load(Store);}
 static bool Allowed(Uri url){
  return url.Scheme=="https"&&url.IsDefaultPort&&url.UserInfo==""&&
   (url.Host=="api.github.com"||url.Host=="github.com"||url.Host=="release-assets.githubusercontent.com"||url.Host=="objects.githubusercontent.com");
 }
 static byte[] Fetch(string url,int size){
  // Framework 4.x launchers can inherit legacy TLS defaults on older Windows installs.
  if(ServicePointManager.SecurityProtocol!=(SecurityProtocolType)0)
   ServicePointManager.SecurityProtocol=(SecurityProtocolType)3072;
  Uri next=new Uri(url);
  var elapsed=System.Diagnostics.Stopwatch.StartNew();
  for(int hop=0;hop<4;hop++){
   if(!Allowed(next))throw new InvalidDataException();
   var request=(HttpWebRequest)WebRequest.Create(next);
   request.AllowAutoRedirect=false;request.UserAgent="Project065-Updater";
   request.Timeout=15000;request.ReadWriteTimeout=15000;
   request.CachePolicy=new System.Net.Cache.RequestCachePolicy(System.Net.Cache.RequestCacheLevel.NoCacheNoStore);
   using(var response=(HttpWebResponse)request.GetResponse()){
    int status=(int)response.StatusCode;
    if(status==301||status==302||status==303||status==307||status==308){
     next=new Uri(next,response.Headers["Location"]);continue;
    }
    if(status!=200||response.ContentLength>size)throw new InvalidDataException();
    using(var input=response.GetResponseStream())
    using(var data=new MemoryStream()){
     var buffer=new byte[65536];int n;
     while((n=input.Read(buffer,0,buffer.Length))>0){
      if(data.Length+n>size||elapsed.Elapsed.TotalSeconds>75)throw new InvalidDataException();
      data.Write(buffer,0,n);
     }
     return data.ToArray();
    }
   }
  }
  throw new InvalidDataException();
 }
 public class Asset {
  public string name {get;set;} public string state {get;set;} public string digest {get;set;}
  public string browser_download_url {get;set;} public int size {get;set;}
 }
 public class Release {
  public string tag_name {get;set;} public bool? draft {get;set;} public bool? prerelease {get;set;}
  public Asset[] assets {get;set;}
 }
 static Asset Metadata(byte[] json,string tag,string digest){
  var r=new JavaScriptSerializer().Deserialize<Release>(Encoding.UTF8.GetString(json));
  if(r==null||r.draft!=false||r.prerelease!=false||r.tag_name!=tag||r.assets==null)throw new InvalidDataException();
  foreach(var a in r.assets){
   if(a.name=="Project065.html"&&a.state=="uploaded"&&a.size>0&&a.size<=Limit&&
      a.browser_download_url==Downloads+tag+"/Project065.html"&&a.digest=="sha256:"+digest)return a;
  }
  throw new InvalidDataException();
 }
 internal static bool Authorized(string host,string route,string header,out string tag,out string digest){
  tag=null;digest=null;
  string prefix="POST "+route+"install/";
  if(!header.StartsWith(prefix,StringComparison.Ordinal)||!header.EndsWith("\r\n\r\n"))return false;
  int end=header.IndexOf(" HTTP/1.1\r\n",StringComparison.Ordinal);
  if(end<=prefix.Length)return false;
  tag=header.Substring(prefix.Length,end-prefix.Length);
  if(!Tag.IsMatch(tag)||Parse(tag)<=current)return false;
  bool origin=false,server=false;
  foreach(string line in header.Split(new[]{"\r\n"},StringSplitOptions.RemoveEmptyEntries)){
   int colon=line.IndexOf(':');if(colon<0)continue;
   string key=line.Substring(0,colon).ToLowerInvariant(),val=line.Substring(colon+1).Trim();
   if(key=="origin"){if(origin||val!="http://"+host)return false;origin=true;}
   if(key=="host"){if(server||val!=host)return false;server=true;}
   if(key=="x-project065-update"){if(digest!=null||!Hash.IsMatch(val))return false;digest=val;}
   if(key=="transfer-encoding"||(key=="content-length"&&val!="0"))return false;
  }
  return origin&&server&&digest!=null;
 }
 internal static bool Install(string tag,string digest){
  try{
   if(Parse(tag)<=current||!Hash.IsMatch(digest))return false;
   var asset=Metadata(Fetch(Api,1024*1024),tag,digest);
   var bytes=Fetch(asset.browser_download_url,asset.size);
   if(bytes.Length!=asset.size)return false;
   Activate(Store,tag,digest,bytes);return true;
  }catch(Exception){return false;}
 }
 // Isolated test using a synthetic future release. Never reaches GitHub or changes user files.
 internal static int Check(){
  string dir=Path.Combine(Path.GetTempPath(),"Project065-test-"+Guid.NewGuid().ToString("N"));
  try{
   string tag="V4.12.3",host="127.0.0.1:50665",route="/test/";
   byte[] sample=Encoding.UTF8.GetBytes("<!doctype html><title>Project 065 V4.12.3 · PokeMMO companion</title>");
   string hash=Digest(sample),x,y;
   string header="POST "+route+"install/"+tag+" HTTP/1.1\r\nHost: "+host+"\r\nOrigin: http://"+host+"\r\nX-Project065-Update: "+hash+"\r\nContent-Length: 0\r\n\r\n";
   if(!Authorized(host,route,header,out x,out y)||x!=tag||y!=hash)return 21;
   foreach(string wrong in new[]{header.Replace("POST","GET"),header.Replace("Origin: http://","Origin: https://"),header.Replace(tag,"V1.0"),header.Replace(hash,"bad"),header.Replace(route,"/other/")})
    if(Authorized(host,route,wrong,out x,out y))return 22;
   if(Allowed(new Uri("https://github.com.invalid/"))||Allowed(new Uri("http://github.com/")))return 23;
   var asset=new Asset{name="Project065.html",digest="sha256:"+hash,state="uploaded",browser_download_url=Downloads+tag+"/Project065.html",size=sample.Length};
   var release=new Release{tag_name=tag,draft=false,prerelease=false,assets=new[]{asset}};
   var serializer=new JavaScriptSerializer();
   if(Metadata(Encoding.UTF8.GetBytes(serializer.Serialize(release)),tag,hash).size!=sample.Length)return 24;
   release.prerelease=true;
   try{Metadata(Encoding.UTF8.GetBytes(serializer.Serialize(release)),tag,hash);return 25;}catch(InvalidDataException){}
   try{Activate(dir,tag,new string('0',64),sample);return 26;}catch(InvalidDataException){}
   Activate(dir,tag,hash,sample);
   active=null;current=Bundled;Load(dir);
   if(active==null||Digest(active)!=hash||current!=Parse(tag))return 27;
   if(Authorized(host,route,header,out x,out y))return 28;
   File.WriteAllBytes(Path.Combine(dir,"current.dat"),new byte[]{1,2,3});
   active=null;current=Bundled;Load(dir);
   return active==null?0:29;
  }catch(Exception){return 30;}
  finally{if(Directory.Exists(dir)){File.Delete(Path.Combine(dir,"current.dat"));Directory.Delete(dir);}}
 }
}
