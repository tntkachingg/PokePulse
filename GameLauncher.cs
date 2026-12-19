using System;
using System.Diagnostics;
using System.IO;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;

// The desktop window only accepts commands. No executable path, arguments,
// working directory or shell command can be provided by a page or backup.
internal static class GameLauncher {
    const string Key = @"Software\PokePulse\GameLauncher";
    const string Value = "Executable";
    const string Name = "PokeMMO.exe";
    static readonly Regex Command = new Regex(@"\Agame:([0-9]{1,9}):(status|pick|play|forget)\z");

    static bool LocalPath(string path) {
        try {
            if (String.IsNullOrWhiteSpace(path) || !Regex.IsMatch(path, @"\A[A-Za-z]:\\") ||
                path.IndexOf(':', 2) >= 0 || path.IndexOfAny(new[] { '"', '*', '?', '/', '\r', '\n' }) >= 0 ||
                !String.Equals(Path.GetFileName(path), Name, StringComparison.OrdinalIgnoreCase) ||
                !String.Equals(Path.GetFullPath(path), path, StringComparison.OrdinalIgnoreCase)) return false;
            return true;
        } catch (Exception) { return false; }
    }

    static string Read() {
        using (var key = Registry.CurrentUser.OpenSubKey(Key)) {
            return key == null ? "" : key.GetValue(Value, "", RegistryValueOptions.DoNotExpandEnvironmentNames) as string ?? "";
        }
    }
    static void Save(string path) {
        using (var key = Registry.CurrentUser.CreateSubKey(Key)) {
            if (path.Length == 0) key.DeleteValue(Value, false);
            else key.SetValue(Value, path, RegistryValueKind.String);
        }
    }
    static string Select(Form owner, string previous) {
        using (var dialog = new OpenFileDialog {
            Title = "PokePulse  ·  PokeMMO.exe", Filter = "PokeMMO (PokeMMO.exe)|PokeMMO.exe",
            CheckFileExists = true, CheckPathExists = true, RestoreDirectory = true,
            Multiselect = false, AddExtension = false, DereferenceLinks = false
        }) {
            if (LocalPath(previous) && File.Exists(previous)) dialog.InitialDirectory = Path.GetDirectoryName(previous);
            return dialog.ShowDialog(owner) == DialogResult.OK ? dialog.FileName : null;
        }
    }
    static bool Exists(string path) {
        var drive = new DriveInfo(Path.GetPathRoot(path));
        return drive.DriveType != DriveType.Network && File.Exists(path) &&
               (File.GetAttributes(path) & FileAttributes.ReparsePoint) == 0;
    }
    static bool Running() {
        var games = Process.GetProcessesByName("PokeMMO");
        foreach (var game in games) game.Dispose();
        return games.Length != 0 || BattleCapture.FindStartupGame() != null;
    }
    static ProcessStartInfo StartInfo(string path) {
        return new ProcessStartInfo(path) { WorkingDirectory = Path.GetDirectoryName(path), UseShellExecute = false };
    }
    static void Launch(string path) {
        using (var process = Process.Start(StartInfo(path))) {
            if (process == null) throw new IOException();
        }
    }
    sealed class Result {
        public string status, path;
        public bool configured;
        public Result(string state, string location) {
            status = state;
            path = location;
            configured = location.Length > 0;
        }
    }
    sealed class Session {
        public Func<string> read, pick;
        public Action<string> save, start;
        public Func<string, bool> exists;
        public Func<bool> running;
        readonly Stopwatch recentlyStarted = new Stopwatch();
        public Result Apply(string action) {
            string path = "";
            try {
                if (action == "forget") {
                    save("");
                    return new Result("cleared", "");
                }
                string previous = read();
                if (LocalPath(previous)) path = previous;
                if (action == "pick") {
                    string chosen = pick();
                    if (chosen == null) return new Result("cancelled", path);
                    if (!LocalPath(chosen) || !exists(chosen)) return new Result("invalid", path);
                    save(chosen);
                    return new Result("picked", chosen);
                }
                if (action != "status" && action != "play") return new Result("invalid", path);
                if (path.Length == 0) return new Result(String.IsNullOrEmpty(previous) ? "unconfigured" : "invalid", "");
                if (!exists(path)) return new Result("missing", path);
                if (action == "status") return new Result("ready", path);
                if ((recentlyStarted.IsRunning && recentlyStarted.ElapsedMilliseconds < 5000) || running())
                    return new Result("running", path);
                start(path);
                recentlyStarted.Restart();
                return new Result("started", path);
            } catch (Exception) { return new Result("error", path); }
        }
    }
    static bool Trusted(string source, string page) {
        return !String.IsNullOrEmpty(page) && source != null &&
            String.Equals(source.Split('#')[0], page, StringComparison.Ordinal);
    }
    static Session Simulated() {
        string stored = "";
        return new Session {
            read = () => stored, save = p => stored = p, pick = () => null,
            running = () => false, exists = p => false,
            start = p => { throw new InvalidOperationException(); }
        };
    }
    internal static async Task Attach(CoreWebView2 core, Form owner, string trustedPage, bool test) {
        var state = test ? Simulated() : new Session {
            read = Read, save = Save, pick = () => Select(owner, Read()),
            running = Running, exists = Exists, start = Launch
        };
        bool busy = false;
        core.Settings.IsWebMessageEnabled = true;
        core.WebMessageReceived += (sender, e) => {
            if (!Trusted(e.Source, trustedPage) || !Trusted(core.Source, trustedPage)) return;
            string raw;
            try { raw = e.TryGetWebMessageAsString(); } catch (ArgumentException) { return; }
            if (raw == null || raw.Length > 24) return;
            var match = Command.Match(raw);
            if (!match.Success || owner.IsDisposed || owner.Disposing) return;
            string id = match.Groups[1].Value, action = match.Groups[2].Value;
            // A native modal picker must run outside the WebView2 callback.
            owner.BeginInvoke(new Action(() => {
                if (owner.IsDisposed || owner.Disposing) return;
                try {
                    if (!Trusted(core.Source, trustedPage)) return;
                    Result result;
                    if (busy && action != "status") result = new Result("error", "");
                    else {
                        if (action == "pick") busy = true;
                        try { result = state.Apply(action); }
                        finally { if (action == "pick") busy = false; }
                    }
                    if (owner.IsDisposed || owner.Disposing || !Trusted(core.Source, trustedPage)) return;
                    core.PostWebMessageAsJson(new JavaScriptSerializer().Serialize(new { channel = "game", id, result }));
                } catch (InvalidOperationException) { }
                catch (System.Runtime.InteropServices.COMException) { }
            }));
        };
        await core.AddScriptToExecuteOnDocumentCreatedAsync(@"
          (() => {
            if(window!==window.top || !window.chrome?.webview)return;
            const queue=new Map(), bridge=window.chrome.webview;
            let next=0;
            bridge.addEventListener('message',({data})=>{
              if(data?.channel!=='game')return;
              queue.get(data.id)?.(data.result);
            });
            Object.defineProperty(window,'pokePulseGame',{value:action=>new Promise(resolve=>{
              const failure={status:'error',configured:false,path:''};
              if(!['status','pick','play','forget'].includes(action) ||
                 (" + (test ? "false" : "true") + @" && action!=='status' && !navigator.userActivation.isActive))return resolve(failure);
              const id=String(++next);
              const finish=value=>{clearTimeout(timer);queue.delete(id);resolve(value)};
              const timer=setTimeout(()=>finish(failure),action==='pick'?600000:15000);
              queue.set(id,finish);
              try { bridge.postMessage('game:'+id+':'+action) } catch { finish(failure) }
            })});
          })();");
    }

    // All dependencies are substituted, including process and preference access.
    internal static int Check() {
        try {
            const string path = @"D:\Games & Apps\Poké MMO\PokeMMO.exe";
            const string page = "http://127.0.0.1:50665/pokepulse/test/";
            if (!Trusted(page + "#battle", page) || Trusted(page + "?x", page) ||
                Trusted("https://example.com/", page) || Trusted(page + "extra", page)) return 101;
            if (!Command.IsMatch("game:1:play") || Command.IsMatch("game:1:play:other") ||
                Command.IsMatch("game:1:play\n") || Command.IsMatch("game:1:exec")) return 102;
            var s = Simulated();
            int launches = 0;
            s.start = p => { if (p != path) throw new IOException(); launches++; };
            if (s.Apply("play").status != "unconfigured" || s.Apply("pick").status != "cancelled") return 103;
            s.exists = p => true;
            s.pick = () => path;
            if (s.Apply("pick").status != "picked" || s.Apply("status").path != path || launches != 0) return 104;
            foreach (var bad in new[] { @"\\host\game\PokeMMO.exe", @"C:\Users\..\PokeMMO.exe",
                @"C:\Games\Other.exe", "PokeMMO.exe", @"C:\game.exe:PokeMMO.exe", path + " /args" }) {
                s.pick = () => bad;
                var r = s.Apply("pick");
                if (r.status != "invalid" || r.path != path || !r.configured || s.read() != path) return 105;
            }
            s.pick = () => null;
            if (s.Apply("pick").path != path || s.Apply("status").status != "ready") return 106;
            s.exists = p => false;
            if (s.Apply("play").status != "missing" || launches != 0) return 107;
            s.exists = p => true;
            s.running = () => true;
            if (s.Apply("play").status != "running" || launches != 0) return 108;
            s.running = () => false;
            if (s.Apply("play").status != "started" || s.Apply("play").status != "running" || launches != 1) return 109;
            if (s.Apply("forget").configured || s.Apply("status").status != "unconfigured") return 110;
            var options = StartInfo(path);
            if (options.UseShellExecute || options.FileName != path || options.Arguments != "" ||
                options.WorkingDirectory != Path.GetDirectoryName(path)) return 111;
            return 0;
        } catch (Exception) { return 112; }
    }
}
