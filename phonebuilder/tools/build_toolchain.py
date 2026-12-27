#!/usr/bin/env python3
"""Assemble the on-device toolchain (JDK 21 + aapt2 for Android) as an app asset.

    python3 tools/build_toolchain.py arm64-v8a  app/src/arm64/assets
    python3 tools/build_toolchain.py x86_64     app/src/x86/assets     (emulator)

Packages come from the Termux repository, over HTTPS, and every download is
checked against the SHA-256 in the repository index. Only the libraries that
the JDK and aapt2 really link against are kept. Needs dpkg-deb and readelf.
"""
import hashlib, os, re, shutil, subprocess, sys, tempfile, urllib.parse, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor

REPO = "https://packages.termux.dev/apt/termux-main/"
ARCH = {"arm64-v8a": "aarch64", "x86_64": "x86_64"}
PACKAGES = """openjdk-21 aapt2 abseil-cpp fmt libc++ libexpat libpng libprotobuf libzopfli zlib
libandroid-shmem libandroid-spawn libiconv libjpeg-turbo littlecms ca-certificates-java""".split()
# Provided by Android itself, or desktop-only (sound) and never loaded in a build.
SYSTEM = {"libc.so", "libdl.so", "libm.so", "liblog.so", "libandroid.so", "libasound.so"}
JDK_SKIP = {"demo", "man", "jmods", "include"}


def needed(path):
    out = subprocess.run(["readelf", "-d", path], capture_output=True, text=True).stdout
    return set(re.findall(r"\(NEEDED\).*\[(.+?)\]", out))


def is_elf(path):
    with open(path, "rb") as f:
        return f.read(4) == b"\x7fELF"


def main(abi, outdir):
    arch = ARCH[abi]
    tmp = tempfile.mkdtemp(prefix="toolchain-")
    try:
        index = urllib.request.urlopen(f"{REPO}dists/stable/main/binary-{arch}/Packages").read().decode()
        pkgs = {}
        for block in index.split("\n\n"):
            p = dict(l.split(": ", 1) for l in block.split("\n") if ": " in l and l[0] != " ")
            if p:
                pkgs[p["Package"]] = p

        def fetch(name):
            p = pkgs[name]
            data = urllib.request.urlopen(REPO + urllib.parse.quote(p["Filename"])).read()
            if hashlib.sha256(data).hexdigest() != p["SHA256"]:
                raise SystemExit(f"checksum mismatch: {name}")
            deb = os.path.join(tmp, name + ".deb")
            with open(deb, "wb") as f:
                f.write(data)
            return deb

        with ThreadPoolExecutor(6) as pool:
            debs = list(pool.map(fetch, PACKAGES))
        root = os.path.join(tmp, "root")
        for deb in debs:
            subprocess.run(["dpkg-deb", "-x", deb, root], check=True, stderr=subprocess.DEVNULL)
        usr = os.path.join(root, "data/data/com.termux/files/usr")
        jdk = os.path.join(usr, "lib/jvm/java-21-openjdk")

        files = {"bin/aapt2": os.path.join(usr, "bin/aapt2")}
        for d, dirs, names in os.walk(jdk):
            if d == jdk:
                dirs[:] = [x for x in dirs if x not in JDK_SKIP]
            for n in names:
                rel = os.path.relpath(os.path.join(d, n), jdk)
                if rel not in ("lib/src.zip", "lib/security/cacerts"):
                    files["jdk/" + rel] = os.path.join(d, n)
        files["jdk/lib/security/cacerts"] = os.path.join(usr, "etc/tls/certs/java/cacerts")

        # Follow NEEDED entries to find the shared libraries that are really used.
        own = {os.path.basename(k) for k in files if k.startswith("jdk/lib/")}
        todo = set().union(*(needed(p) for p in files.values() if os.path.isfile(p) and is_elf(p)))
        done = set()
        while todo - done:
            n = (todo - done).pop()
            done.add(n)
            if n in SYSTEM or n in own:
                continue
            p = os.path.join(usr, "lib", n)
            if not os.path.exists(p):
                raise SystemExit(f"missing library: {n}")
            files["lib/" + n] = p
            todo |= needed(p)

        notice = ["Packages in this toolchain (source: https://github.com/termux/termux-packages)", ""]
        notice += [f"{n} {pkgs[n]['Version']}  {pkgs[n].get('Homepage', '')}" for n in PACKAGES]
        os.makedirs(outdir, exist_ok=True)
        out = os.path.join(outdir, "toolchain.zip")
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for rel, src in sorted(files.items()):
                z.write(os.path.realpath(src), rel)
            z.writestr("NOTICE.txt", "\n".join(notice) + "\n")
        with open(out, "rb") as f:
            digest = hashlib.sha256(f.read()).hexdigest()
        with open(os.path.join(outdir, "toolchain.version"), "w") as f:
            f.write(digest[:16])
        print(f"{out}: {os.path.getsize(out) // 1048576} MB, {len(files)} files")
    finally:
        shutil.rmtree(tmp)


if __name__ == "__main__":
    main(*sys.argv[1:3])
