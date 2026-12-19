# DS4 3D credits

[DualShock 4 PlayStation Controller](https://sketchfab.com/3d-models/dualshock-4-playstation-controller-e3c2f0dc16524fc19cdde45bad1de1a9) by [shaielwolf](https://sketchfab.com/shaielwolf), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The local file ds4-medium.glb is the [medium animated variant](https://github.com/stefanomerinoderui/dualshock4-3d-animated/blob/main/model/Dualshock_4_animated_medium.glb) with separated controls, pivots, animation clips and optimized textures from stefanomerinoderui. Padview uses the GLB unchanged and applies interactive poses, lighting, trails and press highlights at runtime. The upstream repository has no separate license for its code. Its viewer code is not included.

The file ds4-hd.glb is derived from the [full-resolution animated GLB](https://github.com/stefanomerinoderui/dualshock4-3d-animated/blob/main/model/Dualshock_4_animated.glb) by the same creators. Padview resampled the embedded textures to 2048 pixels for the front shell, controls and touchpad, and 1024 pixels for secondary surfaces. The geometry and animation tracks are unchanged. The medium variant is retained for lower-memory devices.

The web viewer loads ds4-web.glb, a copy of ds4-hd.glb with textures compressed using JPEG and lossless WebP at their existing resolutions. Geometry and animation data are unchanged.

The optional textures/ds4 package uses the same full-resolution animated GLB. The shell, finish, touchpad and button maps were extracted as PNG. The stick and trigger normal maps were encoded as 4:4:4 JPEG at the original 4096 × 4096 resolution. Padview increases normal strength for this mode.

The black finish uses the original shell.png. Blue, red, purple, silver and Sakura use separate 4096 × 4096 lossless WebP base-color maps derived from the same model. Sakura also includes a touchpad map, projected from Padview's sakura.png. To rebuild the WebP maps from the project root, run node tools/bake-ds4.cjs with sharp installed.

Studio lighting — [Studio Small 08](https://polyhaven.com/a/studio_small_08), Poly Haven (CC0).
