---
title: "Custom head unit interface on a Korean navigation unit"
description: "My car came from Korea with a touch screen I could not use. How I gave its FineDrive BF300, a Windows CE 7 unit, a new interface in Ukrainian."
url: /
lang: en
hreflang_group: A
schema: [WebSite, Article]
main_image: assets/screens/site-home.png
date_checked: 2026-12-27
---

# How a Korean car screen became usable for its owner

My 2014 Chevrolet Captiva is the Korean version. It has a built-in navigator, a FineDrive BF300, with a decent touch screen and every word on it in Korean. My language is Ukrainian. So the screen was there, and I could not use it.

Now the same screen starts up in Ukrainian. The interface is new, made from scratch, and the Korean factory system is still sitting underneath.

**Why bother:** a comparable Android unit would cost me at least 15,000 hryvnias (Ukrainian money) by my own estimate, before anyone installs it. Cheaper ones exist. But I already had a touch screen that works and shows the reversing camera. I kept it and changed what it shows. What my way cost in hours and money, I never measured.

**The small print:** one car, one unit, not Android Auto or CarPlay, nothing to download.

![Home screen in Ukrainian: a large clock showing 09:35, the date, +2 degrees, speed 0 km/h, a music track with a pause button, and a row of five buttons over a dark landscape with a car](../../assets/screens/site-home.png)
*Home, by day. Drawn on a computer with demo data.*

[Read how it was made](/how-it-was-made/)

## Seen in the car

I ran all of this in the car in December 2026. The unit's logs show it, and there is a film from 27 December.

- **Start.** Ignition on, and the emblem is there within 5 seconds. My start screen comes at about 17, Home at about 22. Not fast, but I don't have to touch anything.
- **Home.** Clock, date, speed, weather, music.
- **Weather.** Hour by hour, from [Open-Meteo.com](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- **Music.** From a USB stick. There is an equaliser too.
- **Car data.** A small OBD adapter reads the car, an Android phone reads the adapter, and the numbers end up on the screen.
- **Two looks.** Day and night.

<!-- media: video-start -->

![Weather screen in Ukrainian: +2 degrees, cloudy, snow from 12:00, and a line of hourly temperatures from +2 at 10:00 to -2 at 16:00](../../assets/screens/site-weather.png)
*Weather by the hour. Drawn on a computer with demo data, snow included.*

### The phone's apps on the car screen

The factory system stays underneath, and my program starts over it. An Android phone draws a second, wide screen that you never see on the phone itself. It sends that picture to the car. I touch the car's screen, and the touch goes back to the phone.

So Waze runs on the phone and I look at it on the dashboard. On the film the phone connects by itself, the app tiles come up, and Waze opens from my dock, which also has a Back button. A small window opens over Waze, moves and closes. The page inside it had not loaded yet.

The picture changes only a few times per second. Video is for passengers or a parked car. [Phone apps on the car screen](/phone-apps-old-car-screen/) has the numbers from one drive.

## What stays from the factory

Nearly everything. The FineDrive system is still installed and I can open it, Korean menus and all. The reversing camera still beats my program to the screen, as it should. What I did replace is the boot picture and the start animation.

<!-- media: photo-factory-menu -->

## Not yet seen in the car

So far these work only outside the car, with my real phone and a stand-in for the car unit.

- A video playing in the small window over Waze
- A connection through the phone's own hotspot
- A newer way of sending the phone's picture

## Can the language of a FineDrive be changed?

I looked on 27 December 2026 and found no published way to switch a BF300 to another language.

So I went around the problem. My interface has its own text, and I made that text Ukrainian. Any line of it can be translated. The factory menus are as Korean as they ever were.

## Will this work on my unit?

I don't know. I have one BF300, and it is the only unit I have tested.

A mistake in the boot memory, the part a unit starts from, can turn it into a brick. That is why there are no steps here. The source code is not public either. If you are curious what your own unit might do, start with [Windows CE car units](/windows-ce-car-head-unit/).

## Who made it, and who did not

The idea and the design are mine, and so is the debugging, on the computer and in the car. FineDrive and Chevrolet had no part in it. [How it was made](/how-it-was-made/) tells who did what.

If you came for the stack: C++17 on plain Win32 and GDI, with no browser inside, and a Kotlin app on the phone that gets its second screen through Shizuku. [Here is the whole table](/windows-ce-car-head-unit/#built-with).

This page is also in [Ukrainian](/uk/) and [Korean](/ko/). The story and the pictures live in [the GitHub repository]({{repo}}).
