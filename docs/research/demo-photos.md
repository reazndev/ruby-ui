# Demo photos

The showcase's covers, gallery images and compare pairs are free Unsplash photos under the
[Unsplash License](https://unsplash.com/license). The license needs no credit; this list records
where each file came from so it can be traced or replaced. The pixel effect pages use the same
photos.

Each file is cropped from `https://images.unsplash.com/photo-<id>` and saved as JPEG.
The `-before` files are edited copies: `lake-before` desaturated, `hills-before` blurred.
`media/fog-loop.webm` is a seamless 8-second zoom over `media/wide-1.jpg`, made with ffmpeg:

```bash
ffmpeg -loop 1 -framerate 30 -t 8 -i media/wide-1.jpg -vf "scale=3840:2400:flags=lanczos,\
zoompan=z='1+0.12*(1-cos(2*PI*on/240))/2':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=960x600:fps=30,\
format=yuv420p" -c:v libvpx-vp9 -b:v 0 -crf 36 -an media/fog-loop.webm
```

| File | Unsplash photo id |
| --- | --- |
| `sig/cover-1.jpg` | `photo-1508739773434-c26b3d09e071` |
| `sig/cover-2.jpg` | `photo-1458668383970-8ddd3927deed` |
| `sig/cover-3.jpg` | `photo-1483728642387-6c3bdd6c93e5` |
| `sig/cover-4.jpg` | `photo-1418065460487-3e41a6c84dc5` |
| `sig/cover-5.jpg` | `photo-1506905925346-21bda4d32df4` |
| `sig/cover-6.jpg` | `photo-1439853949127-fa647821eba0` |
| `sig/cover-7.jpg` | `photo-1520962922320-2038eebab146` |
| `sig/cover-8.jpg` | `photo-1500534314209-a25ddb2bd429` |
| `media/wide-1.jpg` | `photo-1505765050516-f72dcac9c60e` |
| `media/wide-3.jpg` | `photo-1434394354979-a235cd36269d` |
| `media/wide-6.jpg` | `photo-1486870591958-9b9d0d1dda99` |
| `media/lake-before.jpg`, `media/lake-after.jpg` | `photo-1476514525535-07fb3b4ae5f1` |
| `media/hills-before.jpg`, `media/hills-after.jpg` | `photo-1469474968028-56623f02e42e` |
