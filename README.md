# Custom interface for a FineDrive BF300 car unit: story and pictures, no source code here

![The factory menu: a grid of brown and grey tiles with Korean labels](assets/car/factory-menu-flat.jpg)
*Before: the factory menu in my car.*

![Home screen in Ukrainian: clock, date, temperature, speed, a music track and a row of five buttons](assets/screens/day-home.png)
*After: my interface today, drawn on a computer with demo data.*

![The new Home screen on the unit's screen in the car](assets/car/photo-today-home.jpg)
*The same Home screen in the car, 27 December 2026.*

My 2014 Chevrolet Captiva has a Korean navigation unit with Windows CE 7. The touch screen is decent. The menu was in Korean, so I couldn't use it. Now it has a new interface, in Ukrainian.

I could have bought an Android unit. By my own estimate a comparable one costs at least 15,000 hryvnias (Ukrainian money), and that is before anyone installs it. What this project cost me, I never measured.

The factory system stays underneath, and my program starts over it. The phone draws a second screen and sends the picture to the car. Touches go back to the phone.

**[Read the full story](https://yaroslavpetrukha.github.io/finedrive-custom-head-unit/)** · [Українською](https://yaroslavpetrukha.github.io/finedrive-custom-head-unit/uk/) · [한국어](https://yaroslavpetrukha.github.io/finedrive-custom-head-unit/ko/)

## Will this work on my car?

I don't know. I have tested one BF300, mine. There is nothing to download, and it isn't Android Auto or CarPlay.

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
- After the ignition comes on: the emblem within 5 seconds, my start screen at about 17, Home at about 22. Measured on the film from the car.
- The phone's picture is 1024x498, shown one to one. My dock with buttons takes the other 102 of 600 lines.
- The factory system stays and can be opened. The reversing camera keeps priority.

## Built with

The program draws every dot of the screen itself, with no browser inside. In more detail:

- Unit: Windows Embedded Compact 7 (WEC7, also written WinCE 7 or Windows CE 7) on a Telechips TCC892x, ARM, with Mali-400 MP graphics.
- Interface: C++17 and plain Win32, drawn with GDI. DirectDraw only waits for the screen's refresh. OpenGL ES was tried on the unit and gave a less even picture.
- Compiler: GCC 9.3 from CeGCC (arm-mingw32ce), run in Docker.
- Phone: an Android app in Kotlin. It opens a virtual display through Shizuku and sends the picture over Wi-Fi as MJPEG. H.264 is also built in, not yet seen in the car.
- Car data: an ELM327-type OBD adapter over Bluetooth, read by the phone, read only.
- Libraries and fonts: [jsmn](https://github.com/zserge/jsmn) (MIT), Manrope and Unbounded (SIL OFL).
- Weather data by [Open-Meteo.com](https://open-meteo.com/) and place names by [GeoNames](https://www.geonames.org/), both under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Why there is no code and no guide

This repository holds the website, its texts and pictures. The source code is not public. A mistake in the boot memory, the part a unit starts from, can make the unit unusable.

## Other Windows CE car projects

Other people's work, which I have not tried:

- [WindowsCE-car-mod](https://github.com/Suoliman/WindowsCE-car-mod)
- [CarPlay-for-windowsCE](https://github.com/Suoliman/CarPlay-for-windowsCE)
- [aaview-ce](https://github.com/TheSecondPath/aaview-ce)

## How it was made

First a test on the computer, then a drive, then the unit's log. The idea, the pace, the design and the debugging are mine. The code was written by an AI, Claude. [Step by step](https://yaroslavpetrukha.github.io/finedrive-custom-head-unit/how-it-was-made/).

## Made by

**Petrukha Soft**, [@YaroslavPetrukha](https://github.com/YaroslavPetrukha). Write to me on Telegram, [@Petrukha](https://t.me/Petrukha), or to [yaroslavpetrukha08@gmail.com](mailto:yaroslavpetrukha08@gmail.com).

## Not affiliated

This project has no connection with FineDrive, Chevrolet, Google, Waze or YouTube.

## Rights

All rights reserved, except the fonts. See [LICENSE.md](LICENSE.md).
