---
title: "Custom head unit interface on a Korean navigation unit"
description: "A car from Korea had a touch screen its owner could not use. How a FineDrive BF300 with Windows CE 7 got a new interface in Ukrainian. No download."
url: /
lang: en
hreflang_group: A
schema: [WebSite, Article]
main_image: assets/screens/site-home.png
date_checked: 2026-12-27
---

# How a Korean car screen became usable for its owner

"The screen is there, but you cannot use it." That is how the owner of a car from Korea describes the problem. Now the same screen starts up in Ukrainian, the owner's native language, and the Korean factory system is still inside.

The unit is a FineDrive BF300, a Korean navigator built into a 2014 Chevrolet Captiva. Its new interface starts by itself with the car. It is not Android Auto or CarPlay.

**Why it started:** by the owner's own estimate, a comparable Android unit costs at least 15,000 hryvnias (Ukrainian money), without the installer's work. Cheaper Android head units are sold too. But the screen already in the car is a touch screen of decent quality and shows the reversing camera, so he kept it and changed what it shows. If your screen or touch is broken, or you want real Android Auto or CarPlay, a new unit is the better choice. What this project itself cost was not measured. The owner thinks many people in Ukraine who brought or bought a car from Korea have had the same problem. That is a belief, not a count.

**The limits:** one unit, one car. Nothing to download, no instructions.

![Home screen in Ukrainian: a large clock showing 09:35, the date, +2 degrees, speed 0 km/h, a music track with a pause button, and a row of five buttons over a dark landscape with a car](../../assets/screens/site-home.png)
*Home, day look. Demo data, drawn on a computer. Interface text in Ukrainian.*

[Read how it was made](/how-it-was-made/)

## Seen in the car

All of this ran on the real unit. Its own logs from December 2026 show it, and so does the film from the car of 27 December.

- **Start.** After the ignition comes on, the emblem is there within 5 seconds, our start screen at about 17 seconds and Home at about 22. We measured this on the film.
- **Home.** Clock, date, speed, weather and music on one screen.
- **Weather.** With an hourly forecast from [Open-Meteo.com](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- **Music.** From a USB stick, with an equaliser.
- **Car data.** It comes from an OBD adapter, a small plug that reads the car's own data, through an Android phone.
- **Two looks.** One for day, one for night.

<!-- media: video-start -->

![Weather screen in Ukrainian: +2 degrees, cloudy, snow from 12:00, and a line of hourly temperatures from +2 at 10:00 to -2 at 16:00](../../assets/screens/site-weather.png)
*Weather by the hour. Demo data, drawn on a computer. Interface text in Ukrainian.*

### The phone's apps on the car screen

An Android phone can also send its apps to this screen, and touches go back to the phone. The film of 27 December 2026 shows the phone connecting by itself, the tiles for its apps, Waze opened from our dock, and a Back button on the dock. A small window opens over Waze, moves and closes; the page inside it had not loaded. The picture changes only a few times per second, so video is for passengers or a parked car. [How the phone's apps reach the car screen](/phone-apps-old-car-screen/) has the numbers from one drive.

## What stays from the factory

The FineDrive system is still installed and can be opened. The reversing camera keeps priority. The factory boot picture and start animation were replaced with ours.

<!-- media: photo-factory-menu -->

## Not yet seen in the car

So far these parts have run only on the phone, with a stand-in for the car unit:

- A video playing in the small window over Waze
- A connection through the phone's own hotspot
- A newer way of sending the phone's picture

## Can the language of a FineDrive be changed?

We looked on 27 December 2026 and found no published way to switch a BF300 to another language.

Our interface does not translate the factory one. It is a separate program with its own text. That text is Ukrainian today, and every line of it can be translated.

## Will this work on my unit?

We do not know. Only one BF300 was tested, and nothing is known about other FineDrive models.

A mistake in the boot memory, the part a unit starts from, can leave it unusable. So there are no steps here. The source code is not public either. If you are curious about your own unit, start with [what a Windows CE car unit can still do](/windows-ce-car-head-unit/).

## Who made it, and who did not

The idea, the design and the debugging are the owner's. The interface was written from scratch in C++, a programming language. [How it was made](/how-it-was-made/) says how the unit was tested and who did which part of the work. From Win32 and GDI to Kotlin and Shizuku, [the table of what it is built with](/windows-ce-car-head-unit/#built-with) names the parts.

The project is not affiliated with FineDrive, Chevrolet, Google, Waze or YouTube.

This page is also in [Ukrainian](/uk/) and [Korean](/ko/). The project's story and pictures are kept in [the GitHub repository]({{repo}}), without source code.
