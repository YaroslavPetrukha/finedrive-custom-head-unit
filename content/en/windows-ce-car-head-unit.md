---
title: "Windows CE car head unit: what one owner made it do"
description: "What a Windows CE 7 car unit can still do: a new C++ and Win32 interface, music, weather, car data and phone apps on one FineDrive BF300."
url: /windows-ce-car-head-unit/
lang: en
hreflang_group: none
schema: [TechArticle, BreadcrumbList]
main_image: assets/screens/site-music.png
date_checked: 2026-12-27
---

# What can a Windows CE car unit still do?

This car unit now starts, by itself, into a program its factory never made.

A Windows CE car unit can run a new interface if someone writes one for that exact unit. On one FineDrive BF300 with Windows Embedded Compact 7, our own program shows a clock, weather, music and car data. This does not make it an Android unit, and other units may behave differently.

**The limits:** we tested one BF300 and no other model. This page has no files and no installation steps.

## What is inside this one

This unit runs Windows Embedded Compact 7, from the Windows CE family. It is not an Android device.

The BF300 is a Korean unit. [Korean press reported it in January 2013](https://www.autoview.co.kr/ko-kr/articles/46886). Ours sits in a 2014 Chevrolet Captiva. It has a Telechips TCC892x chip, a screen of 1024 by 600 dots, and 816 MB of memory that programs can use. The factory menus are in Korean.

<!-- media: photo-screen-side -->

## Seen in the car

The new program is written in C++, a common programming language, for this one unit. About 22 seconds after the ignition comes on, its Home screen is there. From there you can open:

- Music from a USB stick, with sound settings
- Weather, hour by hour
- Data from the car, passed on by an Android phone
- A day look and a night look
- The apps of an Android phone, on the same screen

![Music screen in Ukrainian, night look: a large track name, the artist under it, a list button, previous, pause and next buttons, and a row of five buttons below](../../assets/screens/site-music.png)
*Music, night look. Demo data, drawn on a computer. Interface text in Ukrainian.*

![Sound screen in Ukrainian: four sound presets on the left, five equaliser sliders from 60 to 10k in the middle position, and a switched-off option for louder sound at speed](../../assets/screens/day-sound.png)
*Sound settings. Of these, only the equaliser is confirmed in the car. Demo data, drawn on a computer. Interface text in Ukrainian.*

The factory system was not removed. It can still be opened, and the reversing camera still comes first.

## Not yet seen in the car

Some phone features are still waiting for a test in the car. One of them is a video playing in the small window over Waze, for passengers or a parked car. The full list is on the page about [phone apps on an old car screen](/phone-apps-old-car-screen/).

## What it is built with

The system on this unit has many names. Microsoft called it Windows Embedded Compact 7; people also write WEC7, WinCE 7 or Windows CE 7. This is what runs on it, and beside it.

| Part | What is used | Why |
|---|---|---|
| Unit | Telechips TCC892x with one ARM core and Mali-400 MP graphics | It is what the factory built in |
| Interface | C++17 and plain Win32, without MFC or .NET | Written from scratch for this one unit |
| Drawing | GDI into a 32-bit buffer; DirectDraw only waits for the screen's refresh | OpenGL ES was tried on the unit, and its picture was less even |
| Compiler | GCC 9.3 from the CeGCC toolchain (arm-mingw32ce), in Docker | Programs for the unit are built on an ordinary computer |
| Phone app | Kotlin, for Android 8 and newer by its settings; used on one phone with Android 12 | Shizuku lets it open a virtual display for the apps |
| Link | Wi-Fi, with the picture sent as MJPEG | This is how the drive in the car worked; H.264 is also built in, but not yet seen in the car |
| Car data | An ELM327-type OBD adapter over Bluetooth | The phone reads it and only reads |
| Libraries | waveOut for sound, jsmn (MIT) for JSON, the fonts Manrope and Unbounded (SIL OFL) | Small parts with open licences; waveOut belongs to Windows |
| Data sources | Weather and place names from the two services below | Both allow use when they are named |

Weather data by [Open-Meteo.com](https://open-meteo.com/), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Place names by [GeoNames](https://www.geonames.org/), under the same licence. The weather in the drawn pictures on this site is made up.

How the phone's picture travels is on the page about [phone apps on an old car screen](/phone-apps-old-car-screen/).

## Is this Android Auto, CarPlay or Android?

None of the three. The unit still runs Windows. The phone's apps stay on the phone, and only their picture comes to the car. Other owners have taken other routes, and two of the projects below are about Android Auto and CarPlay.

## What can go wrong

A unit keeps the things it needs for starting in its boot memory. A mistake there can make the whole unit unusable. So this page gives no steps.

## Other people's Windows CE car projects

These are not ours. We have not tested them, and you would use them at your own risk. The descriptions come from their own pages.

- [WindowsCE-car-mod](https://github.com/Suoliman/WindowsCE-car-mod): a new home screen, music player and offline map on the factory screen of a 2011 Hyundai Grandeur.
- [CarPlay-for-windowsCE](https://github.com/Suoliman/CarPlay-for-windowsCE): from the same author. An old Android phone receives CarPlay and passes the picture to the car by cable.
- [aaview-ce](https://github.com/TheSecondPath/aaview-ce): wireless Android Auto on the factory unit of a 2014 Hyundai Veloster, with a Raspberry Pi, a small separate computer.

Each was made for a particular car. Yours may have a different chip or a different version of the system.

## Where to start with your own unit

First find out what you have. Look for the model on the label and for the system name on an information screen, if your unit has one. Write down the system and the chip. Then open the projects above and compare.

To see how this one was understood and tested, step by step, read [how the interface was made](/how-it-was-made/). The short version of the whole project is on [the home page](/).
