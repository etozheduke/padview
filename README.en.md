# Padview

[Русский](README.md) · **English**

Padview displays button presses and stick movement from a physical gamepad on a DualShock 4 shell. Add the transparent overlay to OBS Studio to show your inputs over gameplay.

[Open the studio](https://etozheduke.github.io/padview/?lang=en) · [Ready-to-use Sakura overlay](https://etozheduke.github.io/padview/?overlay=1&lang=en&skin=sakura&trail=1&zone=5&smooth=65)

## Add your controller to OBS

1. Open the studio using the link above. Connect your controller to the computer and press any button on it. The studio should show **Connected**.
2. Choose a shell color below the controller. Move the sticks to preview smoothing, dead zone, and the movement trail. Select **Copy OBS link**.
3. In the OBS scene where you want the controller, go to **Sources → + → Browser**. Create a source named **Padview**.
4. In the source properties, leave **Local file** unchecked and paste the link into **URL**. Start with **800 × 600**. For a 60 FPS stream, you can enable **Use custom frame rate** and set **FPS** to **60**. Select **OK**.
5. Move **Padview** above your game capture in the source list. In the OBS preview, drag a corner handle to resize the controller, then drag it into position.
6. Press a button on your physical controller and move a stick. The button should light up and the stick indicator should move. Your game should be visible around the controller and between its grips.

## Troubleshooting

- **OBS shows the studio or a solid background.** Check that the source URL contains `overlay=1`. **Copy OBS link** generates the transparent overlay URL. Leave the source’s custom CSS at its default.
- **The overlay appears but does not respond.** Right-click the **Padview** source, select **Interact**, click inside the window, and press a controller button. If it still does not respond, check whether the studio detects the controller in a regular browser.
- **OBS still shows the old settings.** After changing the shell or stick settings, copy a fresh link and replace the source URL. If old artwork persists after a site update, select **Refresh cache of current page** in the source properties.

See the [OBS Studio Browser Source guide](https://obsproject.com/kb/browser-source) for the full list of source settings.

GameSir Tarantula renders were generated using the official GameSir catalog as a reference. [Orange](https://gamesir.com/products/gamesir-tarantula-8k-pc) · [MenaRD Edition](https://gamesir.com/products/tarantula-8k-pc-menard-edition)
