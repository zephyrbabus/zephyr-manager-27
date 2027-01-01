#!/usr/bin/env python3
"""
Capacitor Android projesi (android/) üretildikten sonra ApkUpdaterPlugin'i,
REQUEST_INSTALL_PACKAGES iznini ve FileProvider cache-path tanımını idempotent olarak ekler.
"""
import glob
import os
import re
import sys

PLUGIN_TEMPLATE = os.path.join("scripts", "android-apk-updater", "ApkUpdaterPlugin.java")


def patch_android_project() -> None:
    if not os.path.isfile(PLUGIN_TEMPLATE):
        raise SystemExit(f"HATA: {PLUGIN_TEMPLATE} bulunamadi!")

    java_files = sorted(
        glob.glob("android/app/src/main/java/**/MainActivity.java", recursive=True)
    )
    if not java_files:
        raise SystemExit("HATA: MainActivity.java bulunamadi!")

    main_path = java_files[0]
    with open(main_path, "r", encoding="utf-8") as f:
        main_src = f.read()

    pkg_match = re.search(r"^package\s+([\w.]+);", main_src, re.M)
    if not pkg_match:
        raise SystemExit(f"HATA: {main_path} icinde package bildirimi bulunamadi!")
    pkg_name = pkg_match.group(1)

    # 1) ApkUpdaterPlugin.java kopyala
    target_dir = os.path.dirname(main_path)
    target_plugin = os.path.join(target_dir, "ApkUpdaterPlugin.java")
    with open(PLUGIN_TEMPLATE, "r", encoding="utf-8") as f:
        plugin_src = f.read()
    with open(target_plugin, "w", encoding="utf-8") as f:
        f.write(plugin_src.replace("__PACKAGE_NAME__", pkg_name))
    print(f"APK_UPDATER_PLUGIN_YAZILDI: {target_plugin}")

    # 2) MainActivity.java içinde super.onCreate öncesinde registerPlugin(ApkUpdaterPlugin.class) çağır
    if "registerPlugin(ApkUpdaterPlugin.class)" not in main_src:
        if "super.onCreate" in main_src:
            patched, count = re.subn(
                r"(super\.onCreate\s*\(\s*savedInstanceState\s*\)\s*;)",
                r"registerPlugin(ApkUpdaterPlugin.class);\n        \1",
                main_src,
                count=1,
            )
            if count != 1:
                raise SystemExit(f"HATA: {main_path} icinde super.onCreate yamalanamadi!")
        else:
            # Taze Capacitor 6 şablonu: boş BridgeActivity sınıfına onCreate ekle
            if "import android.os.Bundle;" not in main_src:
                main_src = main_src.replace(
                    "import com.getcapacitor.BridgeActivity;",
                    "import android.os.Bundle;\nimport com.getcapacitor.BridgeActivity;",
                    1,
                )
            patched, count = re.subn(
                r"public\s+class\s+MainActivity\s+extends\s+BridgeActivity\s*\{\s*\}",
                (
                    "public class MainActivity extends BridgeActivity {\n"
                    "    @Override\n"
                    "    public void onCreate(Bundle savedInstanceState) {\n"
                    "        registerPlugin(ApkUpdaterPlugin.class);\n"
                    "        super.onCreate(savedInstanceState);\n"
                    "    }\n"
                    "}"
                ),
                main_src,
                count=1,
            )
            if count != 1:
                raise SystemExit(f"HATA: {main_path} icinde MainActivity sinifi yamalanamadi!")
        with open(main_path, "w", encoding="utf-8") as f:
            f.write(patched)
        print(f"MAINACTIVITY_PLUGIN_KAYDEDILDI: {main_path}")
    else:
        print(f"MAINACTIVITY_PLUGIN_ZATEN_KAYITLI: {main_path}")

    # 3) AndroidManifest.xml -> REQUEST_INSTALL_PACKAGES ve Android 9/12 altı dosya izinleri
    manifest_path = "android/app/src/main/AndroidManifest.xml"
    if not os.path.isfile(manifest_path):
        raise SystemExit(f"HATA: {manifest_path} bulunamadi!")
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest_src = f.read()
    permissions = [
        '    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />',
        '    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />',
        '    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />',
    ]
    added = []
    for perm_line in permissions:
        perm_name = re.search(r'android:name="([^"]+)"', perm_line).group(1)
        if perm_name not in manifest_src:
            manifest_src = manifest_src.replace("</manifest>", f"{perm_line}\n</manifest>", 1)
            added.append(perm_name)
    if added:
        with open(manifest_path, "w", encoding="utf-8") as f:
            f.write(manifest_src)
        print(f"MANIFEST_IZINLER_EKLENDI: {', '.join(added)}")
    else:
        print(f"MANIFEST_IZINLER_ZATEN_VAR: {manifest_path}")

    # 4) file_paths.xml -> cache/updates/ ve Capacitor Filesystem/Share yolları
    xml_dir = "android/app/src/main/res/xml"
    os.makedirs(xml_dir, exist_ok=True)
    file_paths_path = os.path.join(xml_dir, "file_paths.xml")
    cache_entry = '    <cache-path name="apk_updates" path="updates/" />'
    files_entry = '    <files-path name="my_files" path="." />'
    if os.path.isfile(file_paths_path):
        with open(file_paths_path, "r", encoding="utf-8") as f:
            fp_src = f.read()
        changed = False
        if 'path="updates/"' not in fp_src:
            fp_src = fp_src.replace("</paths>", f"{cache_entry}\n</paths>", 1)
            changed = True
        if "<files-path" not in fp_src:
            fp_src = fp_src.replace("</paths>", f"{files_entry}\n</paths>", 1)
            changed = True
        if changed:
            with open(file_paths_path, "w", encoding="utf-8") as f:
                f.write(fp_src)
            print(f"FILE_PATHS_GUNCELLENDI: {file_paths_path}")
    else:
        fp_src = (
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<paths xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <external-path name="my_images" path="." />\n'
            '    <cache-path name="my_cache_images" path="." />\n'
            f'{files_entry}\n'
            f'{cache_entry}\n'
            '</paths>\n'
        )
        with open(file_paths_path, "w", encoding="utf-8") as f:
            f.write(fp_src)
        print(f"FILE_PATHS_OLUSTURULDU: {file_paths_path}")


if __name__ == "__main__":
    try:
        patch_android_project()
    except Exception as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
