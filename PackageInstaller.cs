using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;

// Package names are looked up, never extracted as paths. Existing installations
// may contain user files or even the game itself; never replace a directory.
internal static class PackageInstaller {
 const int Limit=128*1024*1024;
 const int ReplaceExisting=1;
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
 [return: MarshalAs(UnmanagedType.Bool)]
 static extern bool MoveFileEx(string source,string destination,int flags);
 sealed class Change {
  internal string Target,Temp,Backup,Hash;
 }
 internal sealed class RollbackException : IOException {
  internal RollbackException(Exception cause):base("Could not restore a package file.",cause){}
 }
 static void Require(bool valid){if(!valid)throw new InvalidDataException();}
 static void SafeFile(string path){
  var attrs=File.GetAttributes(path);
  if((attrs&(FileAttributes.ReparsePoint|FileAttributes.Directory|FileAttributes.ReadOnly))!=0)
   throw new UnauthorizedAccessException();
 }
 internal static string Previous;
 // Windows can keep the previous executable mapped until this process exits.
 // Only retry cleanup for the exact backup created by this transaction.
 internal static void CleanupPrevious(string ticket){
  if(String.IsNullOrEmpty(ticket))return;
  string[] parts=ticket.Split('|');Guid token;
  if(parts.Length!=2||!Guid.TryParseExact(parts[0],"N",out token))return;
  string path=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,".pokepulse-"+token.ToString("N")+".previous");
  try{
   if(!File.Exists(path))return;
   SafeFile(path);
   if(!String.Equals(FileVersionInfo.GetVersionInfo(path).ProductName,"PokePulse",StringComparison.Ordinal)||
      FileHash(path)!=parts[1])return;
   for(int retry=0;retry<30&&File.Exists(path);retry++){
    RemoveTemp(path);
    if(File.Exists(path))System.Threading.Thread.Sleep(150);
   }
  }catch(IOException){}catch(UnauthorizedAccessException){}
 }
 static void RemoveTemp(string file){
  try{File.Delete(file);}catch(IOException){}catch(UnauthorizedAccessException){}
 }
 static byte[] Read(ZipArchiveEntry entry){
  Require(entry.Length>0&&entry.Length<=Limit);
  byte[] result=new byte[(int)entry.Length];
  using(var input=entry.Open()){
   int offset=0;
   while(offset<result.Length){
    int count=input.Read(result,offset,result.Length-offset);
    Require(count!=0);offset+=count;
   }
   Require(input.ReadByte()==-1);
  }
  return result;
 }
 static void VerifyPage(Stream page,string tag){
  Require(page!=null);
  using(var reader=new StreamReader(page,new UTF8Encoding(false,true),false,4096,true)){
   var prefix=new char[4096];
   string head=new string(prefix,0,reader.ReadBlock(prefix,0,prefix.Length));
   Require(head.StartsWith("<!doctype html>",StringComparison.OrdinalIgnoreCase)&&
     head.Contains("<title>PokePulse V"+tag.TrimStart('v','V')+" · PokeMMO companion</title>"));
  }
 }
 // Each file needs its own reflection-only context because the full and
 // portable launchers share an assembly identity.
 public sealed class InspectLauncher : MarshalByRefObject {
  public void Verify(string file,string tag,bool portable){
   var assembly=Assembly.ReflectionOnlyLoadFrom(file);
   using(var page=assembly.GetManifestResourceStream("PokePulse.html")){
    if(portable)VerifyPage(page,tag);
    else Require(page==null);
   }
  }
 }
 static void VerifyExe(string file,string tag,bool portable){
  var version=AppUpdates.Parse(tag);
  var v=FileVersionInfo.GetVersionInfo(file);
  Require(v.ProductName=="PokePulse"&&v.FileMajorPart==version.Major&&v.FileMinorPart==version.Minor&&
          v.FileBuildPart==version.Build&&v.FilePrivatePart==0);
  var identity=AssemblyName.GetAssemblyName(file);
  Require(identity.Name=="PokePulse"&&identity.Version==new Version(version.Major,version.Minor,version.Build,0));
  var domain=AppDomain.CreateDomain("PokePulse package verification");
  try{
   var inspector=(InspectLauncher)domain.CreateInstanceFromAndUnwrap(typeof(PackageInstaller).Assembly.Location,typeof(InspectLauncher).FullName);
   inspector.Verify(file,tag,portable);
  }finally{AppDomain.Unload(domain);}
 }
 static string FileHash(string file){
  using(var input=File.OpenRead(file))
  using(var sha=System.Security.Cryptography.SHA256.Create())
   return BitConverter.ToString(sha.ComputeHash(input)).Replace("-","").ToLowerInvariant();
 }
 // A Studio export from an older build could use the same filename.
 static bool StarterLabels(Stream stream){
  try{
   using(var archive=new ZipArchive(stream,ZipArchiveMode.Read)){
    var info=archive.GetEntry("info.xml");
    if(info==null||info.Length<1||info.Length>16384)return false;
    var settings=new System.Xml.XmlReaderSettings{DtdProcessing=System.Xml.DtdProcessing.Prohibit,XmlResolver=null,MaxCharactersInDocument=16384};
    using(var reader=System.Xml.XmlReader.Create(info.Open(),settings)){
     reader.MoveToContent();
     return reader.Name=="resource"&&reader.GetAttribute("name")=="PokePulse Starter Labels"&&reader.GetAttribute("author")=="PokePulse";
    }
   }
  }catch(InvalidDataException){return false;}catch(System.Xml.XmlException){return false;}
 }
 static void Stage(string root,string name,ZipArchive zip,string tag,List<Change> changes){
  string path=Path.Combine(root,name.Replace('/',Path.DirectorySeparatorChar));
  bool exe=name=="PokePulse.exe";
  if(!exe&&name!="PokePulse.html"&&!File.Exists(path))return;
  var parent=Path.GetDirectoryName(path);
  if((File.GetAttributes(parent)&FileAttributes.ReparsePoint)!=0)throw new UnauthorizedAccessException();
  if(name.EndsWith(".zip",StringComparison.Ordinal)){
   if((File.GetAttributes(path)&(FileAttributes.ReparsePoint|FileAttributes.Directory))!=0)throw new UnauthorizedAccessException();
   using(var old=File.OpenRead(path))if(!StarterLabels(old))return;
  }
  SafeFile(path);
  var member=zip.GetEntry(name);
  Require(member!=null);
  byte[] bytes=Read(member);
  if(name=="PokePulse.html"){
   using(var page=new MemoryStream(bytes))VerifyPage(page,tag);
  }else if(name.EndsWith(".zip",StringComparison.Ordinal)){
   using(var labels=new MemoryStream(bytes))Require(StarterLabels(labels));
  }else if(!exe){
   Require(FileVersionInfo.GetVersionInfo(path).ProductName=="PokePulse");
  }
  string hash=AppUpdates.Digest(bytes);
  if(!exe&&FileHash(path)==hash)return;
  string stem=Path.Combine(parent,".pokepulse-"+Guid.NewGuid().ToString("N"));
  var item=new Change{Target=path,Backup=stem+".previous",Temp=stem+".tmp",Hash=hash};
  using(var file=new FileStream(item.Temp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
   changes.Add(item);
   file.Write(bytes,0,bytes.Length);file.Flush(true);
  }
  Require(FileHash(item.Temp)==hash);
  if(name.EndsWith(".exe",StringComparison.Ordinal)){
#if PORTABLE
   VerifyExe(item.Temp,tag,exe);
#else
   VerifyExe(item.Temp,tag,false);
#endif
  }
 }
 internal static string Apply(byte[] package,string tag,string digest,bool simulateFailure){
  Require(package.Length>0&&package.Length<=Limit&&AppUpdates.Parse(tag)>AppUpdates.Bundled);
  Require(AppUpdates.Digest(package)==digest);
  string launcher=typeof(PackageInstaller).Assembly.Location;
  Require(String.Equals(Path.GetFileName(launcher),"PokePulse.exe",StringComparison.OrdinalIgnoreCase));
  string root=Path.GetDirectoryName(launcher);
  if((File.GetAttributes(root)&FileAttributes.ReparsePoint)!=0)throw new UnauthorizedAccessException();
  var changes=new List<Change>();
  string originalHash=FileHash(launcher);
  try{
   using(var zip=new ZipArchive(new MemoryStream(package),ZipArchiveMode.Read)){
    var names=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
    long total=0;
    Require(zip.Entries.Count<=1024);
    foreach(var entry in zip.Entries){
     string n=entry.FullName;
     Require(n.Length>0&&!n.StartsWith("/")&&!n.Contains("\\")&&!n.Contains(":")&&
      !("/"+n+"/").Contains("/../")&&!("/"+n+"/").Contains("/./")&&names.Add(n));
     Require(entry.Length<=Limit);
     total+=entry.Length;Require(total<=3L*Limit);
    }
#if PORTABLE
    const string optional="Optional/";
    Require(zip.GetEntry("PokePulse.html")==null);
#else
    const string optional="";
    Stage(root,"PokePulse.html",zip,tag,changes);
#endif
    Stage(root,optional+"WikiLens.exe",zip,tag,changes);
    Stage(root,optional+"PokePulse-Labels.zip",zip,tag,changes);
    // Commit the launcher last, after the full set has been staged and checked.
    Stage(root,"PokePulse.exe",zip,tag,changes);
   }
   foreach(var item in changes){
    SafeFile(item.Target);
    File.Replace(item.Temp,item.Target,item.Backup);
    Require(FileHash(item.Target)==item.Hash);
   }
#if UPDATE_TEST
   if(simulateFailure)throw new IOException("Test rollback");
#endif
  }catch{
   Exception rollbackError=null;
   for(int i=changes.Count-1;i>=0;i--){
    var item=changes[i];
    if(!File.Exists(item.Backup))continue;
    // The old launcher can still be mapped. Rename its backup without
    // requesting the write access that File.Replace needs on the source.
    if(!MoveFileEx(item.Backup,item.Target,ReplaceExisting))
     rollbackError=new Win32Exception(Marshal.GetLastWin32Error());
   }
   if(rollbackError!=null)throw new RollbackException(rollbackError);
   throw;
  }finally{
   foreach(var item in changes)RemoveTemp(item.Temp);
  }
  foreach(var item in changes){
   RemoveTemp(item.Backup);
   if(File.Exists(item.Backup)&&String.Equals(item.Target,launcher,StringComparison.OrdinalIgnoreCase))
    Previous=Path.GetFileName(item.Backup).Substring(".pokepulse-".Length,32)+"|"+originalHash;
  }
  return changes[changes.Count-1].Hash;
 }
}
