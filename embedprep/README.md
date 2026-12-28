# EmbedPrep

Offline Android app for embedded C study: assessments, theory, problems, hardware labs and a resume builder.

```sh
./tools/fetch_content.sh                    # creates assets/data.js (not committed)
./tools/build-3d.sh                         # only after editing tools/scene3d.src.js
ANDROID_HOME=/path/to/sdk ./build.sh        # creates build/EmbedPrep.apk
```

The study content comes from https://quntumcode.netlify.app/ and belongs to its owner.
Get permission before publishing or distributing it.

See [SITE_MAP.md](SITE_MAP.md) for what the source site contains and what the app covers.
3D scenes use Three.js (MIT). Roadmap topics come from
[m3y54m/Embedded-Engineering-Roadmap](https://github.com/m3y54m/Embedded-Engineering-Roadmap), CC BY-SA 4.0.
