---
title: "Testing new software on an old car unit, step by step"
description: "How an old Windows CE car unit was understood and tested: a computer first, a stand-in for the unit, the factory system kept, a log read after the drive."
url: /how-it-was-made/
lang: en
hreflang_group: none
schema: [TechArticle, BreadcrumbList]
main_image: assets/screens/day-car.png
date_checked: 2026-12-27
---

# How an old car unit was understood and tested, step by step

The log of one drive counts 24,113 pictures sent from a phone to the car screen, and one dropped. Four other parts of the same project have never been seen in the car.

To test new software on an old car unit, go from the safest place to the riskiest: a computer, then a stand-in for the unit, then the car. Keep the factory system, and read the unit's log after each drive. That is how one Korean navigator got an interface its owner can use.

**The limits:** this is one unit in one car. There is no code to download and no guide to follow.

## Step 1: learn what the unit is

The [FineDrive BF300](/) is a Korean navigation unit built into the dashboard of a 2014 Chevrolet Captiva. The unit calls itself BF300; the label was not checked for the BF300 DR variant.

| Part | On this unit |
|---|---|
| Chip | Telechips TCC892x, of the ARM family |
| System | Windows Embedded Compact 7, from the Windows CE family |
| Screen | 1024 by 600 dots |
| Memory | 816 MB usable |

It is not an Android device. The new interface was written from scratch for this system, in C++, a programming language.

## Step 2: a computer first

A drawing on a computer can show whether a line of text fits and where each button sits. The interface pictures on this site were drawn that way, with made-up data. The photos from the car are labelled as photos. What it cannot show is that the program runs in the car.

The program itself is also built on the computer, not on the unit. The compiler is GCC 9.3 from CeGCC, a set of tools for Windows CE. It runs in Docker, which keeps such an old set of tools in a box of its own.

![Car data screen in Ukrainian: engine 88 degrees, gearbox 64 degrees, battery 14.3 volts, fuel 30 litres, soot filter 35 percent, and a note about 2 errors](../../assets/screens/day-car.png)
*The car data screen. Demo data, drawn on a computer. Interface text in Ukrainian.*

## Step 3: a stand-in for the unit

Phone apps on the car screen need two devices that talk to each other. For the newest parts, the real phone was connected to a stand-in for the car unit. This finds mistakes in the connection without a trip to the car. It still does not prove that the real unit will do the same.

Drawing is one thing that only the unit could settle. OpenGL ES, which uses the graphics part of the chip, was tried on the real unit. Its picture was less even than the one from GDI, the older way of drawing in Windows. So GDI stayed. [The whole list of parts](/windows-ce-car-head-unit/#built-with) is on another page.

## Step 4: keep the factory system

The Korean factory system was not removed. It is still on the unit and can be opened. The reversing camera keeps its priority over the new interface.

<!-- media: photo-screen-front -->

## Step 5: read the log after the drive

A log is a plain list of events that a program writes down as it works. One drive lasted over an hour. During it the unit showed pictures from an Android phone and kept count:

- 24,113 frames, which means single pictures
- 1 of them dropped
- A few frames per second

The log does not say which app was on the phone. [The phone page](/phone-apps-old-car-screen/) explains how the picture travels.

## Step 6: keep two lists

What was seen in the car goes in one list, and the rest goes in the other. The first list is on [the main page](/). These four are still in the second, not yet seen in the car:

- The small YouTube window over Waze
- The Back button for every app
- The phone's own hotspot as the connection
- The newer way of sending the picture

They have worked on the real phone with the stand-in.

## A checklist for your own project

1. Test on a computer before you go to the car.
2. Keep the factory system, and keep a way to open it.
3. Leave the reversing camera its priority.
4. Let the program write a log on every drive.
5. Keep two lists: seen in the car, and not yet seen in the car.
6. Do not present a drawing as a photo.
7. Write down what you did not measure.

## Why there is no guide to the boot memory

The boot memory holds what the unit needs to start. A mistake there can make the unit unusable. We tested one BF300, and we cannot say what the same steps would do to yours. So the steps are not here.

## Who did what

The owner set the whole idea and the pace, and did the design and the debugging; an AI, Claude, put the program together and wrote the code. Hours and cost were not measured.

For the wider picture, with links to other people's projects, see [what a Windows CE car unit can still do](/windows-ce-car-head-unit/).
