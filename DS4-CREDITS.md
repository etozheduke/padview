# DS4 3D credits

[DualShock 4 PlayStation Controller](https://sketchfab.com/3d-models/dualshock-4-playstation-controller-e3c2f0dc16524fc19cdde45bad1de1a9) by [shaielwolf](https://sketchfab.com/shaielwolf), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The local file ds4-medium.glb is the [medium animated variant](https://github.com/stefanomerinoderui/dualshock4-3d-animated/blob/main/model/Dualshock_4_animated_medium.glb) with separated controls, pivots, animation clips and optimized textures from stefanomerinoderui. Padview uses the GLB unchanged and applies interactive poses, lighting, trails and press highlights at runtime. The upstream repository has no separate license for its code. Its viewer code is not included.

The file ds4-hd.glb is derived from the [full-resolution animated GLB](https://github.com/stefanomerinoderui/dualshock4-3d-animated/blob/main/model/Dualshock_4_animated.glb) by the same creators. Padview resampled the embedded textures to 2048 pixels for the front shell, controls and touchpad, and 1024 pixels for secondary surfaces. The geometry and animation tracks are unchanged. The medium variant is retained for lower-memory devices.

The web viewer loads ds4-web.glb, a copy of ds4-hd.glb with textures compressed using JPEG and lossless WebP at their existing resolutions. Geometry and animation data are unchanged.
