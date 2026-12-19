using System;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;

using System.Threading.Tasks;
using System.Diagnostics;

// Only install the matching, verified ZIP from this project's current stable release.
static class AppUpdates {
 const string Repo="tntkachingg/PokePulse";
 const string Api="https://api.github.com/repos/"+Repo+"/releases/latest";
 const string Downloads="https://github.com/"+Repo+"/releases/download/";
 const int Limit=128*1024*1024;
 internal static readonly Version Bundled=new Version(2,3,0);
#if PORTABLE
 internal const string Package="PokePulse-Portable.zip",Edition="portable";
#else
 internal const string Package="PokePulse-Windows.zip",Edition="windows";
#endif
 static readonly object StateLock=new object();
 static volatile string state="idle";
 static string newHash;
 // Keep at most one validated archive in memory, only across a file-lock retry.
 // The single active worker owns the cache. Never read an arbitrary ZIP from disk.
 static byte[] retryArchive;
 static string retryTag,retryDigest;
 static void ForgetArchive(){
  retryArchive=null;retryTag=null;retryDigest=null;
 }
 static byte[] VerifiedArchive(string tag,string digest,Func<string,int,byte[]> fetch){
  if(retryTag==tag&&retryDigest==digest&&retryArchive!=null&&Digest(retryArchive)==digest)return retryArchive;
  ForgetArchive();
  var asset=Metadata(fetch(Api,1024*1024),tag,digest);
  var bytes=fetch(asset.browser_download_url,asset.size);
  if(bytes.Length!=asset.size||Digest(bytes)!=digest)throw new InvalidDataException();
  retryTag=tag;retryDigest=digest;retryArchive=bytes;
  return bytes;
 }
 internal static bool Updated {get{return state=="updated";}}
 internal static bool Installing {get{return state=="installing";}}
 internal static string Status(){
  return new JavaScriptSerializer().Serialize(new {edition=Edition,version="V"+Bundled.ToString(3),status=state});
 }
 static readonly Regex Tag=new Regex(@"\A[Vv]?(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})(?:\.(0|[1-9][0-9]{0,5}))?\z");
 static readonly Regex Hash=new Regex(@"\A[0-9a-f]{64}\z");
 internal static Version Parse(string tag){
  Match m=Tag.Match(tag??"");
  if(!m.Success)throw new InvalidDataException();
  return new Version(Int32.Parse(m.Groups[1].Value),Int32.Parse(m.Groups[2].Value),m.Groups[3].Success?Int32.Parse(m.Groups[3].Value):0);
 }
 internal static string Digest(byte[] bytes){
  using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-","").ToLowerInvariant();
 }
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
   request.AllowAutoRedirect=false;request.UserAgent="PokePulse-Updater";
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
   if(a!=null&&a.name==Package&&a.state=="uploaded"&&a.size>0&&a.size<=Limit&&
      a.browser_download_url==Downloads+tag+"/"+Package&&String.Equals(a.digest,"sha256:"+digest,StringComparison.OrdinalIgnoreCase))return a;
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
  if(!Tag.IsMatch(tag)||Parse(tag)<=Bundled)return false;
  bool origin=false,server=false;
  foreach(string line in header.Split(new[]{"\r\n"},StringSplitOptions.RemoveEmptyEntries)){
   int colon=line.IndexOf(':');if(colon<0)continue;
   string key=line.Substring(0,colon).ToLowerInvariant(),val=line.Substring(colon+1).Trim();
   if(key=="origin"){if(origin||val!="http://"+host)return false;origin=true;}
   if(key=="host"){if(server||val!=host)return false;server=true;}
   if(key=="x-pokepulse-update"){if(digest!=null||!Hash.IsMatch(val))return false;digest=val;}
   if(key=="transfer-encoding"||(key=="content-length"&&val!="0"))return false;
  }
  return origin&&server&&digest!=null;
 }
 internal static bool Begin(string tag,string digest){
  lock(StateLock){
   if(Updated||Installing||state=="recovery"||!Tag.IsMatch(tag??"")||Parse(tag)<=Bundled||!Hash.IsMatch(digest??""))return false;
   state="installing";
   Task.Run(()=>{
    try{
     var bytes=VerifiedArchive(tag,digest,Fetch);
     newHash=PackageInstaller.Apply(bytes,tag,digest,false);
     ForgetArchive();
     state="updated";
    }catch(PackageInstaller.RollbackException){ForgetArchive();state="recovery";}
    catch(UnauthorizedAccessException){state=retryArchive==null?"failed":"locked";}
    catch(IOException ex){
     if(retryArchive!=null&&IsFileLock(ex))state="locked";
     else {ForgetArchive();state="failed";}
    }
    catch(Exception){ForgetArchive();state="failed";}
   });
   return true;
  }
 }
 static bool IsFileLock(IOException error){
  // Access denied, sharing violation, lock violation, or a mapped image.
  return error.HResult==unchecked((int)0x80070005)||error.HResult==unchecked((int)0x80070020)||
    error.HResult==unchecked((int)0x80070021)||error.HResult==unchecked((int)0x800704C8);
 }
 // The old listener and Discord pipe have closed. Keep the same loopback
 // origin and transient route, without refreshing any open browser forms.
#if UPDATE_TEST
 internal static int TestRetry(string file,string tag,string hash){
  var payload=File.ReadAllBytes(file);
  var asset=new Asset{name=Package,digest="sha256:"+hash,state="uploaded",browser_download_url=Downloads+tag+"/"+Package,size=payload.Length};
  var release=new Release{tag_name=tag,draft=false,prerelease=false,assets=new[]{asset}};
  int downloads=0;
  Func<string,int,byte[]> get=(url,max)=>{
   if(url==Api)return Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(release));
   downloads++;return payload;
  };
  string lens=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,Edition=="portable"?"Optional/WikiLens.exe":"WikiLens.exe");
  using(var locked=File.Open(lens,FileMode.Open,FileAccess.Read,FileShare.Read)){
   try{PackageInstaller.Apply(VerifiedArchive(tag,hash,get),tag,hash,false);return 66;}
   catch(IOException){}
   catch(UnauthorizedAccessException){}
  }
  var second=VerifiedArchive(tag,hash,(url,max)=>{throw new IOException("Unexpected download");});
  PackageInstaller.Apply(second,tag,hash,false);
  return downloads==1?0:67;
 }
 internal static void ResumeTest(string hash){
  newHash=hash;
  Environment.SetEnvironmentVariable("POKEPULSE_TEST_HANDOFF","yes");
  Resume("00112233445566778899aabbccddeeff");
 }
#endif
 internal static void Resume(string token){
  string path=typeof(AppUpdates).Assembly.Location;
  using(var file=File.OpenRead(path))
  using(var sha=SHA256.Create()){
   if(BitConverter.ToString(sha.ComputeHash(file)).Replace("-","").ToLowerInvariant()!=newHash)
    throw new InvalidDataException();
   var info=new ProcessStartInfo(path,"--resume"){UseShellExecute=false,WorkingDirectory=Path.GetDirectoryName(path)};
   info.EnvironmentVariables["POKEPULSE_RESUME"]=token;
   if(PackageInstaller.Previous!=null)info.EnvironmentVariables["POKEPULSE_PREVIOUS"]=PackageInstaller.Previous;
   using(var process=Process.Start(info)){if(process==null)throw new IOException();}
  }
 }
 internal static int Check(){
  try{
   string tag="V4.12.3",host="127.0.0.1:50665",route="/test/";
   string hash=Digest(Encoding.UTF8.GetBytes("fixture")),x,y;
   string header="POST "+route+"install/"+tag+" HTTP/1.1\r\nHost: "+host+"\r\nOrigin: http://"+host+"\r\nX-PokePulse-Update: "+hash+"\r\nContent-Length: 0\r\n\r\n";
   if(!Authorized(host,route,header,out x,out y)||x!=tag||y!=hash)return 21;
   foreach(string wrong in new[]{header.Replace("POST","GET"),header.Replace("Origin: http://","Origin: https://"),header.Replace(tag,"V1.0"),header.Replace(hash,"bad"),header.Replace(route,"/other/")})
    if(Authorized(host,route,wrong,out x,out y))return 22;
   if(Allowed(new Uri("https://github.com.invalid/"))||Allowed(new Uri("http://github.com/")))return 23;
   var asset=new Asset{name=Package,digest="sha256:"+hash,state="uploaded",browser_download_url=Downloads+tag+"/"+Package,size=1234};
   var release=new Release{tag_name=tag,draft=false,prerelease=false,assets=new[]{asset}};
   var serializer=new JavaScriptSerializer();
   if(Metadata(Encoding.UTF8.GetBytes(serializer.Serialize(release)),tag,hash).size!=1234)return 24;
   release.prerelease=true;
   try{Metadata(Encoding.UTF8.GetBytes(serializer.Serialize(release)),tag,hash);return 25;}catch(InvalidDataException){}
   release.prerelease=false;
   asset.name="PokePulse.html";
   try{Metadata(Encoding.UTF8.GetBytes(serializer.Serialize(release)),tag,hash);return 26;}catch(InvalidDataException){}
   asset.name=Package;
   asset.browser_download_url="https://github.com/other/"+Package;
   try{Metadata(Encoding.UTF8.GetBytes(serializer.Serialize(release)),tag,hash);return 27;}catch(InvalidDataException){}
   if(Authorized(host,route,header.Replace(tag,"V"+Bundled.ToString(3)),out x,out y))return 28;
   var payload=Encoding.UTF8.GetBytes("fixture");
   asset.size=payload.Length;asset.browser_download_url=Downloads+tag+"/"+Package;
   asset.digest=asset.digest.ToUpperInvariant();
   release.assets=new[]{null,asset};
   int downloads=0;
   Func<string,int,byte[]> get=(url,max)=>{
    if(url==Api)return Encoding.UTF8.GetBytes(serializer.Serialize(release));
    downloads++;return (byte[])payload.Clone();
   };
   var first=VerifiedArchive(tag,hash,get);
   if(VerifiedArchive(tag,hash,get)!=first||downloads!=1)return 31;
   first[0]^=1;
   if(Digest(VerifiedArchive(tag,hash,get))!=hash||downloads!=2)return 32;
   try{VerifiedArchive(tag,new string('0',64),get);return 33;}catch(InvalidDataException){}
   if(retryArchive!=null)return 34;
   if(!IsFileLock(new IOException("Sharing violation",unchecked((int)0x80070020)))||
      IsFileLock(new IOException("Disk full",unchecked((int)0x80070070)))||Begin(null,hash)||Begin(tag,null))return 35;
   foreach(var wrongBytes in new[]{new byte[payload.Length],new byte[payload.Length-1]}){
    try{
     VerifiedArchive(tag,hash,(url,max)=>url==Api?get(url,max):wrongBytes);
     return 36;
    }catch(InvalidDataException){}
    if(retryArchive!=null)return 37;
   }
   ForgetArchive();
   return 0;
  }catch{return 30;}
 }
}
