using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Windows.Globalization;
using Windows.Graphics;
using Windows.Graphics.Capture;
using Windows.Graphics.DirectX;
using Windows.Graphics.DirectX.Direct3D11;
using Windows.Graphics.Imaging;
using Windows.Media.Ocr;
using Windows.Storage.Streams;
using ApiInformation = Windows.Foundation.Metadata.ApiInformation;

internal sealed class BattleCapture {
    const int Units = 10000;
    const uint ClientOnly = 1, RenderFullContent = 2;
    const int ExtendedFrameBounds = 9, Cloaked = 14;
    readonly object gate = new object();
    bool capturing;
    readonly Stopwatch lastVisionRead = new Stopwatch();

    internal sealed class Request {
        public string Language;
        public Rectangle[] Regions;
        public bool Vision;
    }

    sealed class Result {
        public string status { get; set; }
        public string[] texts { get; set; }
    }

    internal sealed class Target {
        public IntPtr Window;
        public uint Process;
        public long Created;
        public string Image;
    }

    internal static bool Authorized(string host, string route, string header, out Request request) {
        request = null;
        if (!header.StartsWith("POST " + route + "battle/poll HTTP/1.1\r\n", StringComparison.Ordinal) ||
            !header.EndsWith("\r\n\r\n", StringComparison.Ordinal)) return false;
        bool origin = false, server = false, length = false;
        string selection = null;
        var lines = header.Split(new[] { "\r\n" }, StringSplitOptions.None);
        for (int i = 1; i < lines.Length - 2; i++) {
            var line = lines[i];
            int colon = line.IndexOf(':');
            if (colon < 1 || Char.IsWhiteSpace(line[0]) || Char.IsWhiteSpace(line[colon - 1])) return false;
            string value = line.Substring(colon + 1).Trim(' ', '\t');
            switch (line.Substring(0, colon).ToLowerInvariant()) {
                case "origin":
                    if (origin || value != "http://" + host) return false;
                    origin = true;
                    break;
                case "host":
                    if (server || value != host) return false;
                    server = true;
                    break;
                case "x-pokepulse-battle":
                    if (selection != null) return false;
                    selection = value;
                    break;
                case "content-length":
                    if (length || value != "0") return false;
                    length = true;
                    break;
                case "transfer-encoding":
                    return false;
            }
        }
        return origin && server && TrySelection(selection, out request);
    }

    static bool TrySelection(string value, out Request request) {
        request = null;
        if (String.IsNullOrEmpty(value) || value.Length > 195) return false;
        var parts = value.Split('|');
        string language = parts[0];
        int live = 0;
        if (language.StartsWith("live", StringComparison.Ordinal)) {
            if (language.Length < 8 || language[4] < '1' || language[4] > '3' || language[5] != '-') return false;
            live = language[4] - '0';
            language = language.Substring(6);
        }
        int primary = parts.Length - 1 - live;
        bool vision = language.StartsWith("vision-", StringComparison.Ordinal);
        if (vision) language = language.Substring(7);
        if (primary < 0 || primary > 4 || (vision && primary != 1)) return false;
        if (parts.Length < 2 || (language != "en" && language != "es" && language != "auto")) return false;
        var regions = new Rectangle[parts.Length - 1];
        long area = 0;
        for (int i = 1; i < parts.Length; i++) {
            var values = parts[i].Split(',');
            if (values.Length != 4) return false;
            var numbers = new int[4];
            for (int j = 0; j < numbers.Length; j++) {
                if (!Int32.TryParse(values[j], NumberStyles.None, CultureInfo.InvariantCulture, out numbers[j]) || numbers[j] > Units) return false;
            }
            var region = new Rectangle(numbers[0], numbers[1], numbers[2], numbers[3]);
            if (region.Width == 0 || region.Height == 0 || region.Right > Units || region.Bottom > Units) return false;
            long cropArea = (long)region.Width * region.Height;
            if (i > primary && cropArea > (long)Units * Units * 35 / 100) return false;
            if (vision && i == 1 && cropArea > (long)Units * Units * 3 / 4) return false;
            area += cropArea;
            regions[i - 1] = region;
        }
        if (area >= Units * Units) return false;
        request = new Request { Language = language, Regions = regions, Vision = vision };
        return true;
    }

    internal async Task<string> Poll(Request request) {
        // PrintWindow can block in the game's window procedure. Keep its work off
        // the loopback listener and allow at most one capture in progress.
        lock (gate) {
            if (capturing || (request.Vision && lastVisionRead.IsRunning && lastVisionRead.ElapsedMilliseconds < 1000))
                return Encode(Failure("busy"));
            if (request.Vision) lastVisionRead.Restart();
            capturing = true;
        }
        var capture = Task.Run(() => {
            try { return Capture(request); }
            finally { lock (gate) capturing = false; }
        });
        var done = await Task.WhenAny(capture, Task.Delay(2500)).ConfigureAwait(false);
        return Encode(done == capture ? capture.GetAwaiter().GetResult() : Failure("busy"));
    }

    static string Encode(Result result) { return new JavaScriptSerializer().Serialize(result); }
    static Result Failure(string status) { return new Result { status = status, texts = new string[0] }; }

    static Result Capture(Request request) {
        IntPtr dpi = IntPtr.Zero;
        try {
            try { dpi = SetThreadDpiAwarenessContext(new IntPtr(-4)); }
            catch (EntryPointNotFoundException) { }
            return CaptureWindow(request);
        } catch (Exception) { return Failure("capture-unavailable"); }
        finally { if (dpi != IntPtr.Zero) SetThreadDpiAwarenessContext(dpi); }
    }

    static Result CaptureWindow(Request request) {
        var selection = FindGameWindows();
        if (selection == null) return Failure("capture-unavailable");
        if (selection.Count == 0) return Failure("no-window");
        if (selection.Count > 1) return Failure("ambiguous");
        Target game = selection[0];
        if (IsIconic(game.Window)) return Failure("minimized");

        NativeRect bounds;
        if (!GetClientRect(game.Window, out bounds) || bounds.Left != 0 || bounds.Top != 0 ||
            !SafeSize(bounds.Right, bounds.Bottom)) return Failure("capture-unavailable");
        var size = new Size(bounds.Right, bounds.Bottom);
        var regions = Array.ConvertAll(request.Regions, region => Pixels(region, size));
        if (Array.Exists(regions, region => region.Width < 4 || region.Height < 4)) return Failure("capture-unavailable");

        OcrEngine engine;
        try { engine = Engine(request.Language); }
        catch (Exception) { return Failure("ocr-unavailable"); }
        if (engine == null) return Failure("ocr-unavailable");

        var crops = new Bitmap[regions.Length];
        try {
            // Desktop CreateForWindow arrived with Windows 10 version 1903.
            // If the API is missing or the capability probe runs out of
            // resources, the older path still targets the same verified HWND.
            // Never retry a denied/failed capture against a different source.
            bool modern = ApiInformation.IsApiContractPresent("Windows.Foundation.UniversalApiContract", 8);
            if (modern) {
                try { modern = GraphicsCaptureSession.IsSupported(); }
                catch (Exception ex) {
                    if (ex.HResult != unchecked((int)0x8007000E)) throw;
                    modern = false;
                }
            }
            bool copied = modern ? CaptureGraphics(game, size, regions, crops)
                                 : CapturePrint(game, size, regions, crops);
            if (!copied || Array.TrueForAll(crops, crop => !HasDetail(crop))) return Failure("capture-unavailable");
            string invalid = CheckSelection(game, size);
            if (invalid != null) return Failure(invalid);
            string[] texts;
            try { texts = ReadCrops(crops, engine); }
            catch (Exception) { return Failure("ocr-unavailable"); }
            invalid = CheckSelection(game, size);
            return invalid == null ? new Result { status = "ok", texts = texts } : Failure(invalid);
        } finally {
            foreach (var crop in crops) if (crop != null) crop.Dispose();
        }
    }

    static bool SafeSize(int width, int height) {
        return width >= 4 && height >= 4 && width <= 8192 && height <= 8192 && (long)width * height <= 33554432;
    }

    static bool CapturePrint(Target game, Size size, Rectangle[] regions, Bitmap[] crops) {
        using (var frame = new Bitmap(size.Width, size.Height, PixelFormat.Format24bppRgb)) {
            if (!IsSame(game, size)) return false;
            using (var graphics = Graphics.FromImage(frame)) {
                graphics.Clear(Color.Black);
                var dc = graphics.GetHdc();
                try {
                    if (!PrintWindow(game.Window, dc, ClientOnly | RenderFullContent)) return false;
                } finally { graphics.ReleaseHdc(dc); }
            }
            if (!IsSame(game, size)) return false;
            CopyCrops(frame, Point.Empty, regions, crops);
            return true;
        }
    }

    static bool CaptureGraphics(Target game, Size clientSize, Rectangle[] regions, Bitmap[] crops) {
        if (!IsSame(game, clientSize)) return false;
        var interop = (IGraphicsCaptureItemInterop)WindowsRuntimeMarshal.GetActivationFactory(typeof(GraphicsCaptureItem));
        var interfaceId = new Guid("79C3F95B-31F7-4EC2-A464-632EF5D30760");
        IntPtr itemPointer = interop.CreateForWindow(game.Window, ref interfaceId);
        GraphicsCaptureItem item;
        try { item = (GraphicsCaptureItem)Marshal.GetObjectForIUnknown(itemPointer); }
        finally { Marshal.Release(itemPointer); }
        var size = item.Size;
        Point offset;
        if (!SafeSize(size.Width, size.Height) || !GraphicsOffset(game.Window, size, clientSize, out offset)) return false;

        using (var device = GraphicsDevice())
        using (var pool = Direct3D11CaptureFramePool.CreateFreeThreaded(device, DirectXPixelFormat.B8G8R8A8UIntNormalized, 1, size))
        using (var session = pool.CreateCaptureSession(item)) {
            if (ApiInformation.IsPropertyPresent("Windows.Graphics.Capture.GraphicsCaptureSession", "IsCursorCaptureEnabled"))
                session.IsCursorCaptureEnabled = false;
            if (!IsSame(game, clientSize)) return false;
            session.StartCapture();
            var wait = Stopwatch.StartNew();
            while (wait.ElapsedMilliseconds < 800) {
                using (var frame = pool.TryGetNextFrame()) {
                    if (frame != null) {
                        Point current;
                        if (frame.ContentSize.Width != size.Width || frame.ContentSize.Height != size.Height ||
                            !IsSame(game, clientSize) || !GraphicsOffset(game.Window, size, clientSize, out current) || current != offset) return false;
                        using (var surface = frame.Surface)
                        using (var bitmap = ReadSurface(surface))
                            return bitmap != null && CopySoftwareCrops(bitmap, size, offset, regions, crops);
                    }
                }
                Thread.Sleep(15);
            }
            return false;
        }
    }

    static SoftwareBitmap ReadSurface(IDirect3DSurface surface) {
        var copying = SoftwareBitmap.CreateCopyFromSurfaceAsync(surface, BitmapAlphaMode.Ignore);
        var read = Stopwatch.StartNew();
        while (copying.Status == Windows.Foundation.AsyncStatus.Started && read.ElapsedMilliseconds < 700) Thread.Sleep(10);
        if (copying.Status == Windows.Foundation.AsyncStatus.Completed) return copying.GetResults();
        if (copying.Status == Windows.Foundation.AsyncStatus.Started) copying.Cancel();
        return null;
    }

    static bool GraphicsOffset(IntPtr window, SizeInt32 size, Size clientSize, out Point offset) {
        offset = Point.Empty;
        NativeRect visible, full;
        NativePoint origin = new NativePoint();
        NativePoint corner = new NativePoint { X = clientSize.Width, Y = clientSize.Height };
        if (!ClientToScreen(window, ref origin) || !ClientToScreen(window, ref corner) ||
            corner.X - origin.X != clientSize.Width || corner.Y - origin.Y != clientSize.Height) return false;
        Point visibleOffset = Point.Empty, fullOffset = Point.Empty;
        bool visibleMatch = GetFrameBounds(window, ExtendedFrameBounds, out visible, 16) == 0 &&
            FrameOffset(visible, origin, size, clientSize, out visibleOffset);
        bool fullMatch = GetWindowRect(window, out full) && FrameOffset(full, origin, size, clientSize, out fullOffset);
        if (visibleMatch && fullMatch && visibleOffset != fullOffset) return false;
        offset = visibleMatch ? visibleOffset : fullOffset;
        return visibleMatch || fullMatch;
    }

    static bool FrameOffset(NativeRect bounds, NativePoint origin, SizeInt32 size, Size clientSize, out Point offset) {
        offset = new Point(origin.X - bounds.Left, origin.Y - bounds.Top);
        return bounds.Right - bounds.Left == size.Width && bounds.Bottom - bounds.Top == size.Height &&
            new Rectangle(0, 0, size.Width, size.Height).Contains(new Rectangle(offset, clientSize));
    }

    static bool CopySoftwareCrops(SoftwareBitmap bitmap, SizeInt32 size, Point offset, Rectangle[] regions, Bitmap[] crops) {
        if (bitmap.BitmapPixelFormat != BitmapPixelFormat.Bgra8 || bitmap.PixelWidth != size.Width || bitmap.PixelHeight != size.Height) return false;
        int stride = size.Width * 4;
        var bytes = new byte[stride * size.Height];
        var buffer = new Windows.Storage.Streams.Buffer((uint)bytes.Length);
        bitmap.CopyToBuffer(buffer);
        if (buffer.Length != bytes.Length) return false;
        using (var reader = DataReader.FromBuffer(buffer)) reader.ReadBytes(bytes);
        var pinned = GCHandle.Alloc(bytes, GCHandleType.Pinned);
        try {
            using (var frame = new Bitmap(size.Width, size.Height, stride, PixelFormat.Format32bppRgb, pinned.AddrOfPinnedObject()))
                CopyCrops(frame, offset, regions, crops);
            return true;
        } finally { pinned.Free(); }
    }

    static void CopyCrops(Bitmap frame, Point offset, Rectangle[] regions, Bitmap[] crops) {
        for (int i = 0; i < regions.Length; i++) {
            var box = regions[i];
            box.Offset(offset);
            crops[i] = frame.Clone(box, frame.PixelFormat);
        }
    }

    static IDirect3DDevice GraphicsDevice() {
        IntPtr device, dxgi = IntPtr.Zero, inspectable = IntPtr.Zero;
        Marshal.ThrowExceptionForHR(D3D11CreateDevice(IntPtr.Zero, 1, IntPtr.Zero, 0x20, IntPtr.Zero, 0, 7, out device, IntPtr.Zero, IntPtr.Zero));
        try {
            var interfaceId = new Guid("54EC77FA-1377-44E6-8C32-88FD5F44C84C");
            Marshal.ThrowExceptionForHR(Marshal.QueryInterface(device, ref interfaceId, out dxgi));
            Marshal.ThrowExceptionForHR(CreateDirect3D11DeviceFromDXGIDevice(dxgi, out inspectable));
            return (IDirect3DDevice)Marshal.GetObjectForIUnknown(inspectable);
        } finally {
            if (inspectable != IntPtr.Zero) Marshal.Release(inspectable);
            if (dxgi != IntPtr.Zero) Marshal.Release(dxgi);
            Marshal.Release(device);
        }
    }

    static Rectangle Pixels(Rectangle region, Size size) {
        // Round toward the inside so OCR never sees pixels beyond a selected box.
        return Rectangle.FromLTRB((region.Left * size.Width + Units - 1) / Units,
            (region.Top * size.Height + Units - 1) / Units,
            region.Right * size.Width / Units, region.Bottom * size.Height / Units);
    }

    static bool HasDetail(Bitmap crop) {
        Color first = crop.GetPixel(0, 0);
        for (int y = 0; y < crop.Height; y += 3) {
            for (int x = 0; x < crop.Width; x += 3) {
                if (crop.GetPixel(x, y) != first) return true;
            }
        }
        return false;
    }

    static OcrEngine Engine(string requested) {
        if (requested == "auto") {
            var profile = OcrEngine.TryCreateFromUserProfileLanguages();
            if (profile != null && (profile.RecognizerLanguage.LanguageTag.Split('-')[0] == "en" ||
                profile.RecognizerLanguage.LanguageTag.Split('-')[0] == "es")) return profile;
            return Engine("en") ?? Engine("es");
        }
        var preferred = OcrEngine.TryCreateFromLanguage(new Language(requested == "es" ? "es-ES" : "en-US"));
        if (preferred != null) return preferred;
        foreach (var language in OcrEngine.AvailableRecognizerLanguages) {
            if (String.Equals(language.LanguageTag.Split('-')[0], requested, StringComparison.OrdinalIgnoreCase))
                return OcrEngine.TryCreateFromLanguage(language);
        }
        return null;
    }

    static string[] ReadCrops(Bitmap[] crops, OcrEngine engine) {
        var texts = new string[crops.Length];
        int limit = (int)OcrEngine.MaxImageDimension;
        for (int i = 0; i < crops.Length; i++) {
            var crop = crops[i];
            double scale = Math.Min(2.0, (double)limit / Math.Max(crop.Width, crop.Height));
            using (var image = new Bitmap(crop, Math.Max(1, (int)(crop.Width * scale)), Math.Max(1, (int)(crop.Height * scale))))
                texts[i] = PokePulse.Recognize(image, engine, true).GetAwaiter().GetResult();
        }
        return texts;
    }

    static bool GameWindow(string title, string windowClass) {
        if (windowClass != "GLFW30" && windowClass != "LWJGL") return false;
        // Some PokeMMO windows use a Cyrillic capital Em in the title.
        // Match only the seven-character game prefix. Inspect still verifies
        // the window class, executable, ownership and process identity.
        if (title.Length >= 7 && (title[4] == '\u041C' || title[5] == '\u041C'))
            title = title.Substring(0,7).Replace('\u041C','M') + title.Substring(7);
        return title == "PokeMMO" || title.StartsWith("PokeMMO - ", StringComparison.Ordinal) ||
            title.StartsWith("PokeMMO | ", StringComparison.Ordinal) || title.StartsWith("PokeMMO [", StringComparison.Ordinal);
    }

    static bool GameImage(string image, Func<string, bool> exists) {
        string file = Path.GetFileName(image);
        if (String.Equals(file, "PokeMMO.exe", StringComparison.OrdinalIgnoreCase)) return exists(image);
        if (!String.Equals(file, "javaw.exe", StringComparison.OrdinalIgnoreCase)) return false;
        var bin = new DirectoryInfo(Path.GetDirectoryName(image));
        var jre = bin.Parent;
        return String.Equals(bin.Name, "bin", StringComparison.OrdinalIgnoreCase) && jre != null &&
            String.Equals(jre.Name, "jre", StringComparison.OrdinalIgnoreCase) && jre.Parent != null &&
            exists(image) && exists(Path.Combine(jre.Parent.FullName, "PokeMMO.exe"));
    }

    static Target Inspect(IntPtr window) {
        if (!IsWindowVisible(window) || GetWindow(window, 4) != IntPtr.Zero) return null;
        var title = new StringBuilder(256);
        var name = new StringBuilder(64);
        if (GetWindowText(window, title, title.Capacity) < 7 || GetClassName(window, name, name.Capacity) == 0 ||
            !GameWindow(title.ToString(), name.ToString())) return null;
        int cloaked;
        if (DwmGetWindowAttribute(window, Cloaked, out cloaked, sizeof(int)) != 0 || cloaked != 0) return null;
        var target = WindowProcess(window);
        return target != null && GameImage(target.Image, File.Exists) ? target : null;
    }

    static List<Target> FindGameWindows() {
        var games = new List<Target>();
        bool enumerated = EnumWindows((window, state) => {
            var target = Inspect(window);
            if (target != null) games.Add(target);
            return true;
        }, IntPtr.Zero);
        return enumerated ? games : null;
    }

    internal static Target FindStartupGame() {
        var games = FindGameWindows();
        return games != null && games.Count == 1 ? games[0] : null;
    }

    internal static bool IsGameRunning(Target game) {
        const uint synchronize = 0x100000, queryLimitedInformation = 0x1000;
        var process = OpenProcess(synchronize | queryLimitedInformation, false, game.Process);
        if (process == IntPtr.Zero) return Marshal.GetLastWin32Error() != 87;
        try {
            long created, exited, kernel, user;
            if (GetProcessTimes(process, out created, out exited, out kernel, out user) && created != game.Created)
                return false;
            return WaitForSingleObject(process, 0) != 0;
        } finally { CloseHandle(process); }
    }

    internal static Target WindowProcess(IntPtr window) {
        uint pid;
        if (GetWindowThreadProcessId(window, out pid) == 0 || pid == 0) return null;
        var process = OpenProcess(0x1000, false, pid);
        if (process == IntPtr.Zero) return null;
        try {
            long created, exited, kernel, user;
            var image = new StringBuilder(32768);
            int pathLength = image.Capacity;
            if (!GetProcessTimes(process, out created, out exited, out kernel, out user) ||
                !QueryFullProcessImageName(process, 0, image, ref pathLength)) return null;
            return new Target { Window = window, Process = pid, Created = created, Image = image.ToString() };
        } finally { CloseHandle(process); }
    }

    static bool SameTarget(Target game, Target current) {
        return current != null && current.Window == game.Window && current.Process == game.Process &&
            current.Created == game.Created && String.Equals(current.Image, game.Image, StringComparison.OrdinalIgnoreCase);
    }

    static bool HasClientSize(IntPtr window, Size expected) {
        NativeRect actual;
        return !IsIconic(window) && GetClientRect(window, out actual) && actual.Left == 0 && actual.Top == 0 &&
            actual.Right == expected.Width && actual.Bottom == expected.Height;
    }

    static bool IsSame(Target game, Size expected) {
        return SameTarget(game, Inspect(game.Window)) && HasClientSize(game.Window, expected);
    }

    static string CaptureSelectionStatus(Target game, List<Target> selection) {
        if (selection != null && selection.Count > 1) return "ambiguous";
        return selection != null && selection.Count == 1 && SameTarget(game, selection[0]) ? null : "capture-unavailable";
    }

    static string CheckSelection(Target game, Size expected) {
        return CaptureSelectionStatus(game, FindGameWindows()) ?? (HasClientSize(game.Window, expected) ? null : "capture-unavailable");
    }

    // This check uses a synthetic image only and never enumerates or captures windows.
    internal static int Check() {
        try {
            const string host = "127.0.0.1:50665", route = "/test/";
            const string regionHeader = "X-PokePulse-Battle: en|0,0,4500,4999|5000,5000,5000,5000";
            string header = "POST /test/battle/poll HTTP/1.1\r\nHost: " + host + "\r\nOrigin: http://" + host + "\r\n" + regionHeader + "\r\nContent-Length: 0\r\n\r\n";
            Request request;
            if (!Authorized(host, route, header, out request) || request.Regions.Length != 2 || request.Language != "en") return 70;
            foreach (string bad in new[] { header.Replace("POST", "GET"), header.Replace(route, "/wrong/"),
                header.Replace("Origin: http://", "Origin: https://"), header.Replace("Host: 127", "Host: 128"),
                header.Replace("Content-Length: 0", "Content-Length: 1"), header.Replace("Content-Length: 0", "Transfer-Encoding: chunked"),
                header.Replace(regionHeader, regionHeader + "\r\n" + regionHeader), header.Replace(regionHeader, ""),
                header.Replace("4500,4999", "4500,10001"), header.Replace("0,0,4500,4999", "0,0,10000,10000") }) {
                Request rejected;
                if (Authorized(host, route, bad, out rejected)) return 71;
            }
            string vision = header.Replace(regionHeader, "X-PokePulse-Battle: vision-es|100,200,5000,5000");
            if (!Authorized(host, route, vision, out request) || !request.Vision || request.Language != "es" ||
                request.Regions.Length != 1) return 79;
            foreach (string bad in new[] { vision.Replace("5000,5000", "9900,9800"),
                vision.Replace("5000,5000", "5000,5000|1,1,200,200"),
                vision.Replace("vision-es", "vision-fr"), vision.Replace("vision-es", "VISION-es") }) {
                Request rejected;
                if (Authorized(host, route, bad, out rejected)) return 80;
            }
            string combined = vision.Replace("vision-es","live2-vision-es").Replace("5000,5000", "5000,5000|0,0,3800,1400|0,7000,10000,3000");
            if (!Authorized(host, route, combined, out request) || !request.Vision || request.Regions.Length != 3) return 85;
            string liveOnly = header.Replace(regionHeader, "X-PokePulse-Battle: live1-en|0,0,3800,1400");
            if (!Authorized(host, route, liveOnly, out request) || request.Vision || request.Regions.Length != 1) return 86;
            foreach (string bad in new[] {combined.Replace("live2-", "live3-"), liveOnly.Replace("live1-", "live0-"),
              liveOnly.Replace("live1-", "live4-"), liveOnly.Replace("live1-", "live2-"), liveOnly.Replace("live1-", "live1/"),
              liveOnly.Replace("3800,1400", "10000,3501"), combined.Replace("5000,5000", "9700,9600")})
                if (Authorized(host, route, bad, out request)) return 87;
            if (!Authorized(host, route, header, out request) || request.Vision) return 81;
            if (!GameWindow("PokeM\u041CO", "GLFW30") || !GameWindow("Poke\u041CMO", "LWJGL") ||
                GameWindow("PokeM\u041CO", "Chrome_WidgetWin_1") || GameWindow("PokeM\u041CO browser", "GLFW30")) return 88;
            if (!GameWindow("PokeMMO", "GLFW30") || !GameWindow("PokeMMO - Player", "GLFW30") ||
                GameWindow("PokeMMO browser", "GLFW30") || GameWindow("PokeMMO", "Chrome_WidgetWin_1")) return 72;
            const string game = @"C:\Games\PokeMMO\PokeMMO.exe", java = @"C:\Games\PokeMMO\jre\bin\javaw.exe";
            const string otherJava = @"C:\Java\jre\bin\javaw.exe";
            Func<string, bool> files = path => path == game || path == java || path == otherJava;
            if (!GameImage(game, files) || !GameImage(java, files) || GameImage(otherJava, files) || GameImage(game, path => false)) return 73;
            var selected = new Target { Window = new IntPtr(1), Process = 1, Created = 1, Image = game };
            var other = new Target { Window = new IntPtr(2), Process = 1, Created = 1, Image = game };
            if (CaptureSelectionStatus(selected, new List<Target> { selected }) != null ||
                CaptureSelectionStatus(selected, new List<Target> { selected, other }) != "ambiguous" ||
                CaptureSelectionStatus(selected, new List<Target> { other }) != "capture-unavailable") return 82;
            if (Pixels(new Rectangle(1, 1, 9998, 9998), new Size(640, 360)) != Rectangle.FromLTRB(1, 1, 639, 359)) return 74;
            if (!CheckGraphicsCrop()) return 78;
            var engine = Engine(request.Language);
            if (engine == null) return 75;
            using (var frame = new Bitmap(820, 220, PixelFormat.Format24bppRgb)) {
                using (var draw = Graphics.FromImage(frame))
                using (var font = new Font("Arial", 28)) {
                    draw.Clear(Color.White);
                    draw.DrawString("Garchomp", font, Brushes.Black, 10, 5);
                    draw.DrawString("outside", font, Brushes.Black, 415, 5);
                    draw.DrawString("Pikachu", font, Brushes.Black, 420, 120);
                }
                using (var first = frame.Clone(Pixels(request.Regions[0], frame.Size), PixelFormat.Format24bppRgb))
                using (var second = frame.Clone(Pixels(request.Regions[1], frame.Size), PixelFormat.Format24bppRgb)) {
                    var texts = ReadCrops(new[] { first, second }, engine);
                    if (!texts[0].ToLowerInvariant().Contains("garchomp") || !texts[1].ToLowerInvariant().Contains("pikachu") ||
                        String.Join(" ", texts).ToLowerInvariant().Contains("outside")) return 76;
                }
            }
            return 0;
        } catch (Exception) { return 77; }
    }

    static bool CheckGraphicsCrop() {
        var size = new SizeInt32 { Width = 16, Height = 8 };
        var bounds = new NativeRect { Left = -16, Top = 32, Right = 0, Bottom = 40 };
        var client = new Size(8, 4);
        Point offset;
        if (FrameOffset(bounds, new NativePoint { X = -17, Y = 34 }, size, client, out offset) ||
            !FrameOffset(bounds, new NativePoint { X = -11, Y = 34 }, size, client, out offset) || offset != new Point(5, 2)) return false;

        var bytes = new byte[size.Width * size.Height * 4];
        for (int i = 0; i < bytes.Length; i += 4) {
            int column = i / 4 % size.Width;
            bytes[i + (column >= offset.X ? 2 : 0)] = 255;
            bytes[i + 3] = 255;
        }
        var crops = new Bitmap[1];
        try {
            using (var bitmap = new SoftwareBitmap(BitmapPixelFormat.Bgra8, size.Width, size.Height, BitmapAlphaMode.Ignore))
            using (var writer = new DataWriter()) {
                writer.WriteBytes(bytes);
                bitmap.CopyFromBuffer(writer.DetachBuffer());
                if (!CopySoftwareCrops(bitmap, size, offset, new[] { new Rectangle(Point.Empty, client) }, crops)) return false;
            }
            return crops[0].Size == client && crops[0].GetPixel(0, 0).ToArgb() == Color.Red.ToArgb();
        } finally { if (crops[0] != null) crops[0].Dispose(); }
    }

    [StructLayout(LayoutKind.Sequential)]
    struct NativeRect { public int Left, Top, Right, Bottom; }
    [StructLayout(LayoutKind.Sequential)]
    struct NativePoint { public int X, Y; }
    [ComImport, Guid("3628E81B-3CAC-4C60-B7F4-23CE0E0C3356"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IGraphicsCaptureItemInterop {
        IntPtr CreateForWindow(IntPtr window, ref Guid interfaceId);
    }
    delegate bool EnumWindow(IntPtr window, IntPtr state);

    [DllImport("user32.dll")] static extern bool EnumWindows(EnumWindow callback, IntPtr state);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr window);
    [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr window, uint command);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr window, StringBuilder name, int length);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr window, StringBuilder text, int length);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window, out uint process);
    [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr window, out NativeRect bounds);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr window, out NativeRect bounds);
    [DllImport("user32.dll")] static extern bool ClientToScreen(IntPtr window, ref NativePoint origin);
    [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
    [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr window, IntPtr dc, uint flags);
    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr window, int attribute, out int value, int size);
    [DllImport("dwmapi.dll", EntryPoint = "DwmGetWindowAttribute")] static extern int GetFrameBounds(IntPtr window, int attribute, out NativeRect bounds, int size);
    [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr OpenProcess(uint access, bool inherit, uint process);
    [DllImport("kernel32.dll")] static extern uint WaitForSingleObject(IntPtr handle, uint milliseconds);
    [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr objectHandle);
    [DllImport("kernel32.dll")] static extern bool GetProcessTimes(IntPtr process, out long created, out long exited, out long kernel, out long user);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool QueryFullProcessImageName(IntPtr process, uint flags, StringBuilder name, ref int length);
    [DllImport("d3d11.dll")] static extern int CreateDirect3D11DeviceFromDXGIDevice(IntPtr dxgi, out IntPtr inspectable);
    [DllImport("d3d11.dll")] static extern int D3D11CreateDevice(IntPtr adapter, int driverType, IntPtr software, uint flags,
        IntPtr featureLevels, uint count, uint sdkVersion, out IntPtr device, IntPtr featureLevel, IntPtr context);
}
