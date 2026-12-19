using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Security;
using System.Text;
using System.Web.Script.Serialization;
using Microsoft.Win32;

// This watcher checks window and process identity only. Battle capture stays idle.
internal sealed class AutoLaunch {
    const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
    const string Arguments = "--watch-game";
    const string MarkerTitle = "PokePulse Startup ";
    const int ShowMinimizedWithoutActivation = 7, Restore = 9, Close = 0x10;
    static readonly string Exe = typeof(AutoLaunch).Assembly.Location;
    static readonly string InstallId = AppUpdates.Digest(Encoding.UTF8.GetBytes(Exe.ToUpperInvariant())).Substring(0, 24);
    static readonly string RunName = "PokePulse-" + InstallId;
    static readonly string SettingsKey = @"Software\PokePulse\AutoLaunch\" + InstallId;
    static readonly string RunCommand = "\"" + Exe + "\" " + Arguments;
    static readonly string[] Fields = { "enabled", "closeWithGame", "startMinimized", "openBattleLens", "preventDuplicates" };

    readonly string address, executable, property;
    readonly bool[] options = { false, false, false, false, true };
    readonly Stopwatch time = Stopwatch.StartNew();
    readonly GameSession session = new GameSession();
    readonly Pages pages = new Pages();
    BattleCapture.Target game, ownedWindow;
    long pollAt, recentPageUntil = -1, proofUntil, openingUntil = -1;
    string proof;
    HashSet<IntPtr> beforeLaunch;
    bool closePending, minimizePending, openedForGame;

    internal AutoLaunch(string address, string executable, string token, bool handoff) {
        this.address = address;
        this.executable = executable;
        property = "PokePulse.Startup." + InstallId + "." + token;
        try {
            using (var settings = Registry.CurrentUser.OpenSubKey(SettingsKey))
                if (settings != null)
                    for (int i = 1; i < Fields.Length; i++)
                        options[i] = (int)settings.GetValue(Fields[i], options[i] ? 1 : 0) == 1;
        } catch (IOException) { } catch (UnauthorizedAccessException) { } catch (SecurityException) { } catch (InvalidCastException) { }
        options[0] = Registered();
        if (handoff) {
            PageSeen();
            if (Enabled) {
                ownedWindow = FindDesktopWindow(window => GetProp(window, property) == new IntPtr(1));
                game = BattleCapture.FindStartupGame();
                openedForGame = ownedWindow != null && game != null;
                session.Update(game != null, true);
            }
        }
    }

    internal bool Enabled { get { return options[0]; } }
    internal static bool Watching(string[] args) { return args.Length == 1 && args[0] == Arguments; }

    internal static bool Registered() {
        try {
            using (var run = Registry.CurrentUser.OpenSubKey(RunKey))
                return run != null && String.Equals(run.GetValue(RunName) as string, RunCommand, StringComparison.Ordinal);
        } catch (IOException) { return false; }
          catch (UnauthorizedAccessException) { return false; }
          catch (SecurityException) { return false; }
    }

    internal string Status(string error = null) {
        var status = new Dictionary<string, object> { { "supported", true } };
        for (int i = 0; i < options.Length; i++) status[Fields[i]] = options[i];
        if (error != null) status["error"] = error;
        return new JavaScriptSerializer().Serialize(status);
    }

    internal string Change(int field, bool value) {
        try {
            if (field == 0) {
                if (value) {
                    // Windows Run entries accept command lines up to 260 characters.
                    if (RunCommand.Length > 260) return "path-too-long";
                    using (var run = Registry.CurrentUser.CreateSubKey(RunKey))
                        run.SetValue(RunName, RunCommand, RegistryValueKind.String);
                } else {
                    using (var run = Registry.CurrentUser.OpenSubKey(RunKey, true))
                        if (run != null) run.DeleteValue(RunName, false);
                    ForgetWindow();
                    game = null;
                    session.Update(false, false);
                }
            } else {
                using (var settings = Registry.CurrentUser.CreateSubKey(SettingsKey))
                    settings.SetValue(Fields[field], value ? 1 : 0, RegistryValueKind.DWord);
            }
            options[field] = value;
            return null;
        } catch (IOException) { return "registration-failed"; }
          catch (UnauthorizedAccessException) { return "registration-failed"; }
          catch (SecurityException) { return "registration-failed"; }
    }

    // GET is read-only. State changes require the unguessable route, exact same origin,
    // matching Host and one fixed field with a binary value, without a request body.
    internal static bool Request(string host, string route, string header, out int field, out bool value) {
        field = -1;
        value = false;
        string setting;
        bool post;
        if (!RequestHeader(host, route + "auto-launch", header, "x-pokepulse-startup", out setting, out post)) return false;
        if (!post) return true;
        if (setting.Length < 3 || setting[setting.Length - 2] != '=') return false;
        char bit = setting[setting.Length - 1];
        if (bit != '0' && bit != '1') return false;
        field = Array.IndexOf(Fields, setting.Substring(0, setting.Length - 2));
        value = bit == '1';
        return field >= 0;
    }

    static bool RequestHeader(string host, string path, string header, string key, out string payload, out bool post) {
        payload = null;
        post = false;
        if (!header.EndsWith("\r\n\r\n", StringComparison.Ordinal)) return false;
        var lines = header.Split(new[] { "\r\n" }, StringSplitOptions.None);
        string request = path + " HTTP/1.1";
        post = lines[0] == "POST " + request;
        if (!post && lines[0] != "GET " + request) return false;
        bool sameOrigin = false, sameHost = false, length = false;
        for (int i = 1; i < lines.Length - 2; i++) {
            string line = lines[i];
            int colon = line.IndexOf(':');
            if (colon < 1 || Char.IsWhiteSpace(line[0]) || Char.IsWhiteSpace(line[colon - 1])) return false;
            string data = line.Substring(colon + 1).Trim(' ', '\t');
            string name = line.Substring(0, colon).ToLowerInvariant();
            if (name == key) {
                if (payload != null) return false;
                payload = data;
                continue;
            }
            switch (name) {
                case "host":
                    if (sameHost || data != host) return false;
                    sameHost = true;
                    break;
                case "origin":
                    if (sameOrigin || data != "http://" + host) return false;
                    sameOrigin = true;
                    break;
                case "content-length":
                    if (length || data != "0") return false;
                    length = true;
                    break;
                case "transfer-encoding":
                    return false;
            }
        }
        return sameHost && (post ? sameOrigin && payload != null : payload == null);
    }

    internal static bool PageRequest(string host, string route, string header, out string id, out int sequence, out bool active) {
        id = null;
        sequence = 0;
        active = false;
        string data;
        bool post;
        if (!RequestHeader(host, route + "startup-page", header, "x-pokepulse-startup-page", out data, out post) ||
            !post || data.Length < 36 || data.Length > 45) return false;
        var parts = data.Split('/');
        Guid parsed;
        if (parts.Length != 3 || !Guid.TryParseExact(parts[0], "N", out parsed) || parts[0] != parsed.ToString("N") ||
            !Int32.TryParse(parts[1], System.Globalization.NumberStyles.None, System.Globalization.CultureInfo.InvariantCulture, out sequence) ||
            sequence < 1 || (parts[2] != "1" && parts[2] != "0")) return false;
        id = parts[0];
        active = parts[2] == "1";
        return true;
    }

    internal void PageSeen() { recentPageUntil = time.ElapsedMilliseconds + 15000; }

    internal void PageState(string id, int sequence, bool active) {
        if (pages.Update(id, sequence, active, time.ElapsedMilliseconds)) recentPageUntil = -1;
    }

    internal bool RestoreOpenWindow() {
        if (!Enabled || !options[4]) return false;
        if (time.ElapsedMilliseconds < openingUntil && ownedWindow == null) return true;
        if (!OwnsWindow()) return false;
        if (IsIconic(ownedWindow.Window)) ShowWindowAsync(ownedWindow.Window, Restore);
        SetForegroundWindow(ownedWindow.Window);
        return true;
    }

    internal void Poll(Action<string> openPage) {
        if (!Enabled || time.ElapsedMilliseconds < pollAt) return;
        pollAt = time.ElapsedMilliseconds + 1800;
        if (proof != null) FindOpenedWindow();
        if (game != null && !BattleCapture.IsGameRunning(game)) {
            if (options[1] && openedForGame) {
                closePending = true;
                if (proof == null) CloseOwnedWindow();
            }
            openedForGame = false;
            game = null;
            session.Update(false, false);
        }
        if (game == null) game = BattleCapture.FindStartupGame();
        bool open = options[4] && (pages.AnyOpen(time.ElapsedMilliseconds) || time.ElapsedMilliseconds < recentPageUntil || OwnsWindow());
        if (!session.Update(game != null, open)) return;

        ForgetWindow();
        string fragment = options[3] ? "#battle" : "";
        if (File.Exists(executable)) {
            proof = Guid.NewGuid().ToString("N");
            beforeLaunch = new HashSet<IntPtr>();
            EnumWindows((window, state) => { beforeLaunch.Add(window); return true; }, IntPtr.Zero);
            minimizePending = options[2];
            proofUntil = time.ElapsedMilliseconds + 30000;
            fragment = "#startup=" + proof + "&battle=" + (options[3] ? "1" : "0");
        }
        try {
            openPage(address + fragment);
            openedForGame = true;
            openingUntil = time.ElapsedMilliseconds + 10000;
        }
        catch (System.ComponentModel.Win32Exception) { ForgetWindow(); }
        catch (InvalidOperationException) { ForgetWindow(); }
    }

    void FindOpenedWindow() {
        string title = MarkerTitle + proof;
        var candidate = FindDesktopWindow(window => !beforeLaunch.Contains(window) && WindowTitle(window) == title);
        if (candidate != null && SetProp(candidate.Window, property, new IntPtr(1))) {
            ownedWindow = candidate;
            if (minimizePending && !closePending) ShowWindowAsync(candidate.Window, ShowMinimizedWithoutActivation);
            proof = null;
            beforeLaunch = null;
            if (closePending) CloseOwnedWindow();
        } else if (time.ElapsedMilliseconds >= proofUntil) ForgetWindow();
    }

    bool OwnsWindow() {
        if (ownedWindow == null || GetProp(ownedWindow.Window, property) != new IntPtr(1)) return false;
        var current = BattleCapture.WindowProcess(ownedWindow.Window);
        if (current == null || current.Process != ownedWindow.Process || current.Created != ownedWindow.Created ||
            !String.Equals(current.Image, executable, StringComparison.OrdinalIgnoreCase)) return false;
        string title = WindowTitle(ownedWindow.Window);
        return title.StartsWith(MarkerTitle, StringComparison.Ordinal) ||
            (title.StartsWith("PokePulse V", StringComparison.Ordinal) && title.EndsWith("PokeMMO companion", StringComparison.Ordinal));
    }

    void CloseOwnedWindow() {
        if (Enabled && options[1] && OwnsWindow())
            PostMessage(ownedWindow.Window, Close, IntPtr.Zero, IntPtr.Zero);
        ForgetWindow();
    }

    void ForgetWindow() {
        if (ownedWindow != null) RemoveProp(ownedWindow.Window, property);
        ownedWindow = null;
        proof = null;
        beforeLaunch = null;
        openingUntil = -1;
        closePending = false;
        minimizePending = false;
        openedForGame = false;
    }

    BattleCapture.Target FindDesktopWindow(Func<IntPtr, bool> matches) {
        BattleCapture.Target found = null;
        bool ambiguous = false;
        EnumWindows((window, state) => {
            if (!IsWindowVisible(window) || GetWindow(window, 4) != IntPtr.Zero || !matches(window)) return true;
            var name = new StringBuilder(64);
            GetClassName(window, name, name.Capacity);
            if (!name.ToString().StartsWith("WindowsForms10.", StringComparison.Ordinal)) return true;
            var candidate = BattleCapture.WindowProcess(window);
            if (candidate == null || !String.Equals(candidate.Image, executable, StringComparison.OrdinalIgnoreCase)) return true;
            if (found != null) { ambiguous = true; return false; }
            found = candidate;
            return true;
        }, IntPtr.Zero);
        return ambiguous ? null : found;
    }

    static string WindowTitle(IntPtr window) {
        var text = new StringBuilder(256);
        GetWindowText(window, text, text.Capacity);
        return text.ToString();
    }

    sealed class Pages {
        const long Lifetime = 135000;
        readonly Dictionary<string, Page> leases = new Dictionary<string, Page>();

        sealed class Page {
            internal int Sequence;
            internal long Until;
            internal bool Open;
        }

        internal bool Update(string id, int sequence, bool open, long now) {
            Page lease;
            if (leases.TryGetValue(id, out lease)) {
                if (sequence <= lease.Sequence) return false;
            } else {
                if (leases.Count >= 256) { AnyOpen(now); if (leases.Count >= 256) return false; }
                lease = new Page();
                leases.Add(id, lease);
            }
            lease.Sequence = sequence;
            lease.Open = open;
            lease.Until = now + Lifetime;
            return true;
        }

        internal bool AnyOpen(long now) {
            List<string> expired = null;
            bool open = false;
            foreach (var lease in leases) {
                if (lease.Value.Until <= now) {
                    if (expired == null) expired = new List<string>();
                    expired.Add(lease.Key);
                } else open |= lease.Value.Open;
            }
            if (expired != null) foreach (string id in expired) leases.Remove(id);
            return open;
        }
    }

    sealed class GameSession {
        bool handled;
        internal bool Update(bool running, bool alreadyOpen) {
            if (!running) { handled = false; return false; }
            if (handled) return false;
            handled = true;
            return !alreadyOpen;
        }
    }

    internal static int Check() {
        const string host = "127.0.0.1:50665", route = "/pokepulse/0123456789abcdef0123456789abcdef/";
        const string path = route + "auto-launch HTTP/1.1\r\nHost: " + host + "\r\n";
        const string origin = "Origin: http://" + host + "\r\n";
        const string key = "X-PokePulse-Startup: enabled=1\r\n";
        const string post = "POST " + path + origin + key + "Content-Length: 0\r\n\r\n";
        int field;
        bool value;
        if (!Request(host, route, "GET " + path + "\r\n", out field, out value) || field != -1) return 81;
        if (!Request(host, route, post, out field, out value) || field != 0 || !value) return 82;
        if (!Request(host, route, post.Replace("enabled=1", "preventDuplicates=0"), out field, out value) || field != 4 || value) return 83;
        foreach (string invalid in new[] {
            post.Replace("POST", "GET"), post.Replace(route, "/other/"), post.Replace(origin, ""),
            post.Replace(origin, origin + origin), post.Replace(key, key + key),
            post.Replace("Origin: http:", "Origin: https:"), post.Replace("Host: ", "Host: other"),
            post.Replace("enabled=1", "program=1"), post.Replace("enabled=1", "enabled=10"),
            post.Replace("Length: 0", "Length: 1"), post.Replace("Content-Length: 0", "Transfer-Encoding: chunked")
        }) if (Request(host, route, invalid, out field, out value)) return 84;
        var game = new GameSession();
        if (game.Update(false, false) || !game.Update(true, false) || game.Update(true, false) ||
            game.Update(false, false) || game.Update(true, true) || game.Update(true, false) ||
            game.Update(false, false) || !game.Update(true, false)) return 85;
        const string pageId = "f123456789abcdef0123456789abcdef";
        string notice = "POST " + route + "startup-page HTTP/1.1\r\nHost: " + host + "\r\n" + origin +
            "X-PokePulse-Startup-Page: " + pageId + "/2/0\r\n\r\n";
        string id;
        int sequence;
        if (!PageRequest(host, route, notice, out id, out sequence, out value) || id != pageId || sequence != 2 || value ||
            PageRequest(host, route, notice.Replace(origin, ""), out id, out sequence, out value)) return 86;
        var pages = new Pages();
        game = new GameSession();
        if (!pages.Update(pageId, 1, true, 0) || !pages.AnyOpen(0) ||
            !pages.Update(pageId, 2, false, 1) || pages.Update(pageId, 1, true, 2) || pages.AnyOpen(2) ||
            !game.Update(true, pages.AnyOpen(2)) || game.Update(true, false) || game.Update(false, false) ||
            !pages.Update(pageId, 3, true, 3) || game.Update(true, pages.AnyOpen(3)) || pages.AnyOpen(150000)) return 87;
        return 0;
    }

    delegate bool WindowCallback(IntPtr window, IntPtr state);
    [DllImport("user32.dll")] static extern bool EnumWindows(WindowCallback callback, IntPtr state);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr window);
    [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr window, uint command);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr window, StringBuilder name, int length);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr window, StringBuilder text, int length);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern bool SetProp(IntPtr window, string key, IntPtr value);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr GetProp(IntPtr window, string key);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr RemoveProp(IntPtr window, string key);
    [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr window, int command);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32.dll")] static extern bool PostMessage(IntPtr window, uint message, IntPtr first, IntPtr second);
}
