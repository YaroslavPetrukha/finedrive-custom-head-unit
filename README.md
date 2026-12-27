# Custom interface for a FineDrive BF300 car unit: story and pictures, no source code here

![The factory menu: a grid of brown and grey tiles with Korean labels](assets/car/factory-menu-flat.jpg)
*Before: the factory menu, photographed in the car.*

![Home screen in Ukrainian: clock, date, temperature, speed, a music track and a row of five buttons](assets/screens/day-home.png)
*After: today's interface. Demo data, drawn on a computer. Interface text in Ukrainian.*

![The new Home screen on the unit's screen in the car](assets/car/photo-today-home.jpg)
*The new Home screen. Filmed in the car, 27 December 2026.*

A Korean navigation unit with Windows CE 7, in a 2014 Chevrolet Captiva, has a new interface in Ukrainian. Before that, in the owner's words, "the screen is there, but you cannot use it".

Why: by the owner's own estimate, a comparable Android unit costs at least 15,000 hryvnias (Ukrainian money), without the installer's work, and the car already has a decent touch screen. What this project itself cost was not measured.

**[Read the full story](https://yaroslavpetrukha.github.io/finedrive-custom-head-unit/)** · [Українською](https://yaroslavpetrukha.github.io/finedrive-custom-head-unit/uk/) · [한국어](https://yaroslavpetrukha.github.io/finedrive-custom-head-unit/ko/)

## Will this work on my car?

Only one BF300 was tested. There is no download. This is not Android Auto and not CarPlay.

## What has been checked

| Seen in the car | Not yet seen in the car |
|---|---|
| Starts by itself with the car | A video playing in the small window over Waze |
| Clock, speed, weather, music from USB | The phone's own hotspot as the link |
| Car data through an adapter and an Android phone | A newer way of sending the picture |
| Phone apps on the car screen, a few frames per second. The film of 27 December 2026 shows the app tiles, Waze and a Back button on the dock | |
| A small window over Waze that opens, moves and closes | |

Video is for passengers or a parked car.

## The unit and its screen

- Chip: Telechips TCC892x. System: Windows Embedded Compact 7.
- Screen: 1024x600.
- After the ignition comes on: the emblem within 5 seconds, our start screen at about 17, Home at about 22. Measured on the film from the car.
- The phone's picture is 1024x498, shown one to one. Our dock with buttons takes the other 102 of 600 lines.
- The factory system stays and can be opened. The reversing camera keeps priority.

## Built with

The code is not in this repository. These are the parts it is made of:

- Unit: Windows Embedded Compact 7 (WEC7, also written WinCE 7 or Windows CE 7) on a Telechips TCC892x, ARM, with Mali-400 MP graphics.
- Interface: C++17 and plain Win32, drawn with GDI. DirectDraw only waits for the screen's refresh. OpenGL ES was tried on the unit and gave a less even picture.
- Compiler: GCC 9.3 from CeGCC (arm-mingw32ce), run in Docker.
- Phone: an Android app in Kotlin. It opens a virtual display through Shizuku and sends the picture over Wi-Fi as MJPEG. H.264 is also built in, not yet seen in the car.
- Car data: an ELM327-type OBD adapter over Bluetooth, read by the phone, read only.
- Libraries and fonts: [jsmn](https://github.com/zserge/jsmn) (MIT), Manrope and Unbounded (SIL OFL).
- Weather data by [Open-Meteo.com](https://open-meteo.com/) and place names by [GeoNames](https://www.geonames.org/), both under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Why there is no code and no guide

This repository holds the website, its texts and pictures. The source code of the interface is not public. A mistake in the boot memory, the part a unit starts from, can make the unit unusable.

## Other Windows CE car projects

Not ours, not tested by us:

- [WindowsCE-car-mod](https://github.com/Suoliman/WindowsCE-car-mod)
- [CarPlay-for-windowsCE](https://github.com/Suoliman/CarPlay-for-windowsCE)
- [aaview-ce](https://github.com/TheSecondPath/aaview-ce)

## How it was made

Tests on a computer came before each trip to the car, the factory system stayed, and the unit's log was read afterwards. The owner set the idea and the pace, did the design and the debugging; an AI, Claude, put the program together and wrote the code. [Step by step](https://yaroslavpetrukha.github.io/finedrive-custom-head-unit/how-it-was-made/).

## Made by

**Petrukha Soft**, [@YaroslavPetrukha](https://github.com/YaroslavPetrukha).

## Not affiliated

This project has no connection with FineDrive, Chevrolet, Google, Waze or YouTube.

## Rights

All rights reserved, except the fonts. See [LICENSE.md](LICENSE.md).
