---
title: "Windows CE car head unit: what I made mine do"
description: "What a Windows CE 7 car unit can still do: a new C++ and Win32 interface, music, weather, car data and phone apps on my FineDrive BF300."
url: /windows-ce-car-head-unit/
lang: en
hreflang_group: none
schema: [TechArticle, BreadcrumbList]
main_image: assets/screens/site-music.png
date_checked: 2026-12-27
---

# What can a Windows CE car unit still do?

More than its factory menu lets on. The one in my car now starts into my own program, with a clock, weather, music and data from the car.

The catch: somebody has to make that program for that exact unit. I did it for one FineDrive BF300 with Windows Embedded Compact 7. Yours may behave differently, so there are no files or steps here.

## What is inside this one

Windows, right there in the dashboard. The full name is Windows Embedded Compact 7, from the Windows CE family.

The BF300 is a Korean unit, and [the Korean press wrote about it in January 2013](https://www.autoview.co.kr/ko-kr/articles/46886). Mine sits in a 2014 Chevrolet Captiva. Inside are a Telechips TCC892x chip and 816 MB of memory that programs can use. The screen has 1024 by 600 dots, and the factory menus are in Korean.

<!-- media: photo-screen-side -->

## Seen in the car

About 22 seconds after the ignition comes on, my Home screen is there. From it I can open:

- Music from a USB stick, with sound settings
- Weather, hour by hour
- Data from the car, passed on by an Android phone
- A day look and a night look
- The apps of an Android phone, on the same screen

![Music screen in Ukrainian, night look: a large track name, the artist under it, a list button, previous, pause and next buttons, and a row of five buttons below](../../assets/screens/site-music.png)
*Music, by night. Drawn on a computer with demo data.*

![Sound screen in Ukrainian: four sound presets on the left, five equaliser sliders from 60 to 10k in the middle position, and a switched-off option for louder sound at speed](../../assets/screens/day-sound.png)
*Sound settings, drawn on a computer. Of these, I have checked only the equaliser in the car.*

The factory system is still in there and opens when I want it. The reversing camera comes before everything.

## Not yet seen in the car

A video playing in the small window over Waze, for one. That and the rest of the waiting list are on the page about [phone apps on an old car screen](/phone-apps-old-car-screen/).

## What it is built with

In plain words: one program draws the whole screen by itself, dot by dot, with no browser inside and no ready-made buttons. A second, tiny program starts it and keeps an eye on it. The phone has an app of its own.

Now the names. The system goes by Windows Embedded Compact 7, WEC7, WinCE 7 or Windows CE 7, and all four are the same thing.

| Part | What is used | Why |
|---|---|---|
| Unit | Telechips TCC892x with one ARM core and Mali-400 MP graphics | It is what the factory built in |
| Interface | C++17 and plain Win32, without MFC or .NET | Made from scratch for this one unit |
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

None of the three. It is still Windows, and the phone's apps stay on the phone. Only their picture comes to the car. If Android Auto or CarPlay is what you are after, two of the projects below are about exactly that.

## What can go wrong

The whole unit, for good. What it needs to start is kept in its boot memory, and one mistake there can make it unusable.

## Other people's Windows CE car projects

I am not the only one. These belong to other people, I have not tried them, and the descriptions come from their own pages.

- [WindowsCE-car-mod](https://github.com/Suoliman/WindowsCE-car-mod): a new home screen, music player and offline map on the factory screen of a 2011 Hyundai Grandeur.
- [CarPlay-for-windowsCE](https://github.com/Suoliman/CarPlay-for-windowsCE): from the same author. An old Android phone receives CarPlay and passes the picture to the car by cable.
- [aaview-ce](https://github.com/TheSecondPath/aaview-ce): wireless Android Auto on the factory unit of a 2014 Hyundai Veloster, with a Raspberry Pi, a small separate computer.

Each was made for one particular car, just like mine.

## Where to start with your own unit

Find out what you have. The model is on the label, and the system name may be on an information screen. Write down the system and the chip, then compare with the projects above.

How I got to know mine is in [how the interface was made](/how-it-was-made/). The short version is on [the home page](/).
