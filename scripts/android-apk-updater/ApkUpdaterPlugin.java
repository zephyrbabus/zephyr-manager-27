package __PACKAGE_NAME__;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Uygulama içi APK indirici ve kurulum tetikleyicisi.
 * Yalnızca https://github.com/... kaynaklarından ve izin verilen GitHub CDN yönlendirmelerinden indirir.
 */
@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdaterPlugin extends Plugin {
    private static final int MAX_REDIRECTS = 5;
    private static final Set<String> ALLOWED_REDIRECT_HOSTS = new HashSet<>(Arrays.asList(
        "github.com",
        "objects.githubusercontent.com",
        "release-assets.githubusercontent.com",
        "github-releases.githubusercontent.com"
    ));

    private final AtomicBoolean cancelled = new AtomicBoolean(false);
    private volatile HttpURLConnection activeConnection = null;

    @PluginMethod
    public void canInstallPackages(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("granted", hasInstallPermission());
        call.resolve(ret);
    }

    @PluginMethod
    public void openInstallPermissionSettings(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("Bilinmeyen uygulama izin ayarları açılamadı: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        cancelled.set(true);
        HttpURLConnection conn = activeConnection;
        if (conn != null) {
            try {
                conn.disconnect();
            } catch (Exception ignored) {
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        final String rawUrl = call.getString("url", "");
        final String rawName = call.getString("fileName", "zm27-update.apk");

        if (!isAllowedInitialUrl(rawUrl)) {
            call.reject("Güvenlik nedeniyle yalnızca https://github.com/ APK bağlantılarına izin verilir.");
            return;
        }

        if (!hasInstallPermission()) {
            JSObject ret = new JSObject();
            ret.put("status", "permission_required");
            call.resolve(ret);
            return;
        }

        final String safeName = sanitizeFileName(rawName);
        cancelled.set(false);

        new Thread(() -> {
            File targetFile = null;
            HttpURLConnection conn = null;
            try {
                Context ctx = getContext();
                File updatesDir = new File(ctx.getCacheDir(), "updates");
                if (!updatesDir.exists() && !updatesDir.mkdirs()) {
                    call.reject("İndirme klasörü oluşturulamadı.");
                    return;
                }
                targetFile = new File(updatesDir, safeName);
                if (targetFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    targetFile.delete();
                }

                conn = openValidatedConnection(rawUrl);
                activeConnection = conn;

                int statusCode = conn.getResponseCode();
                if (statusCode < 200 || statusCode >= 300) {
                    call.reject("APK indirilemedi (HTTP " + statusCode + ").");
                    return;
                }

                long totalBytes = conn.getContentLengthLong();
                long receivedBytes = 0L;
                long lastEmitAt = 0L;
                int lastPercent = -1;

                try (InputStream in = new BufferedInputStream(conn.getInputStream());
                     FileOutputStream out = new FileOutputStream(targetFile)) {
                    byte[] buffer = new byte[16 * 1024];
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        if (cancelled.get()) {
                            safeDelete(targetFile);
                            JSObject ret = new JSObject();
                            ret.put("status", "cancelled");
                            call.resolve(ret);
                            return;
                        }
                        out.write(buffer, 0, read);
                        receivedBytes += read;

                        long now = System.currentTimeMillis();
                        int pct = totalBytes > 0
                            ? (int) Math.min(100L, Math.round((receivedBytes * 100.0) / totalBytes))
                            : 0;
                        if (pct != lastPercent || now - lastEmitAt >= 150) {
                            lastPercent = pct;
                            lastEmitAt = now;
                            emitProgress(pct, receivedBytes, totalBytes);
                        }
                    }
                    out.flush();
                }

                if (cancelled.get()) {
                    safeDelete(targetFile);
                    JSObject ret = new JSObject();
                    ret.put("status", "cancelled");
                    call.resolve(ret);
                    return;
                }

                if (targetFile.length() <= 0) {
                    safeDelete(targetFile);
                    call.reject("İndirilen APK dosyası boş.");
                    return;
                }

                emitProgress(100, receivedBytes, totalBytes > 0 ? totalBytes : receivedBytes);

                launchPackageInstaller(ctx, targetFile);

                JSObject ret = new JSObject();
                ret.put("status", "install_started");
                ret.put("path", targetFile.getAbsolutePath());
                call.resolve(ret);
            } catch (Exception e) {
                safeDelete(targetFile);
                if (cancelled.get()) {
                    JSObject ret = new JSObject();
                    ret.put("status", "cancelled");
                    call.resolve(ret);
                } else {
                    call.reject("Güncelleme indirilirken hata oluştu: " + e.getMessage(), e);
                }
            } finally {
                if (conn != null) {
                    try {
                        conn.disconnect();
                    } catch (Exception ignored) {
                    }
                }
                activeConnection = null;
            }
        }).start();
    }

    private boolean hasInstallPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            return getContext().getPackageManager().canRequestPackageInstalls();
        }
        return true;
    }

    private void emitProgress(int percent, long receivedBytes, long totalBytes) {
        JSObject data = new JSObject();
        data.put("percent", percent);
        data.put("receivedBytes", receivedBytes);
        data.put("totalBytes", totalBytes);
        notifyListeners("downloadProgress", data);
    }

    private HttpURLConnection openValidatedConnection(String startUrl) throws Exception {
        String current = startUrl;
        for (int i = 0; i <= MAX_REDIRECTS; i++) {
            URL url = new URL(current);
            String protocol = url.getProtocol().toLowerCase(Locale.ROOT);
            String host = url.getHost().toLowerCase(Locale.ROOT);
            if (!"https".equals(protocol)) {
                throw new SecurityException("Yalnızca HTTPS bağlantısına izin verilir.");
            }
            if (i == 0 && !"github.com".equals(host)) {
                throw new SecurityException("İzin verilmeyen güncelleme sunucusu.");
            }
            if (i > 0 && !ALLOWED_REDIRECT_HOSTS.contains(host)) {
                throw new SecurityException("İzin verilmeyen yönlendirme adresi: " + host);
            }

            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.setRequestProperty("User-Agent", "ZephyrManager27-Updater");
            conn.connect();

            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == HttpURLConnection.HTTP_MOVED_PERM
                || code == HttpURLConnection.HTTP_SEE_OTHER
                || code == 307
                || code == 308) {
                String location = conn.getHeaderField("Location");
                conn.disconnect();
                if (location == null || location.isEmpty()) {
                    throw new IllegalStateException("Yönlendirme adresi boş.");
                }
                current = new URL(url, location).toString();
                continue;
            }
            return conn;
        }
        throw new IllegalStateException("Çok fazla yönlendirme yapıldı.");
    }

    private void launchPackageInstaller(Context ctx, File apkFile) {
        Uri apkUri = FileProvider.getUriForFile(
            ctx,
            ctx.getPackageName() + ".fileprovider",
            apkFile
        );
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(intent);
    }

    private static boolean isAllowedInitialUrl(String value) {
        if (value == null || value.trim().isEmpty()) return false;
        try {
            URL url = new URL(value);
            return "https".equalsIgnoreCase(url.getProtocol())
                && "github.com".equalsIgnoreCase(url.getHost());
        } catch (Exception e) {
            return false;
        }
    }

    private static String sanitizeFileName(String name) {
        String cleaned = (name == null ? "zm27-update.apk" : name)
            .replaceAll("[^a-zA-Z0-9._-]", "_")
            .replaceAll("\\.{2,}", "_")
            .replaceAll("^[._-]+", "");
        if (cleaned.isEmpty()) {
            cleaned = "zm27-update.apk";
        }
        if (!cleaned.toLowerCase(Locale.ROOT).endsWith(".apk")) {
            cleaned = cleaned + ".apk";
        }
        return cleaned;
    }

    private static void safeDelete(File file) {
        if (file != null && file.exists()) {
            //noinspection ResultOfMethodCallIgnored
            file.delete();
        }
    }
}
