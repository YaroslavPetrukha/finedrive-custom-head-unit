---
title: "Testing new software on an old car unit, step by step"
description: "How I got to know an old Windows CE car unit and tested on it: a computer first, a stand-in for the unit, the factory system kept, a log after the drive."
url: /how-it-was-made/
lang: en
hreflang_group: none
schema: [TechArticle, BreadcrumbList]
main_image: assets/screens/day-car.png
date_checked: 2026-12-27
---

# How an old car unit was understood and tested, step by step

My rule for testing new software on an old car unit: start where a mistake costs nothing. That means the computer first, then a stand-in for the unit, and the car last. Keep the factory system. After the drive, read the log.

That is how my Korean navigator got an interface I can use. It is one unit in one car, and this page is a story about it. You will not find code or a guide here.

## Step 1: learn what the unit is

It is a [FineDrive BF300](/), a Korean navigator built into the dashboard of my 2014 Chevrolet Captiva. At least that is what the unit calls itself. I have not checked the label for the BF300 DR variant.

| Part | On this unit |
|---|---|
| Chip | Telechips TCC892x, of the ARM family |
| System | Windows Embedded Compact 7, from the Windows CE family |
| Screen | 1024 by 600 dots |
| Memory | 816 MB usable |

So there is Windows in my dashboard, and no Android to install apps on. The interface had to be made from scratch, in C++.

## Step 2: a computer first

Whether a line of text fits, you can see at your desk. Where a button should sit, too. The interface pictures on this site were drawn that way, with made-up data. Photos from the car are labelled as photos.

The program is also built on the computer. Its compiler, GCC 9.3 from the CeGCC tools for Windows CE, runs in Docker, which keeps such an old set of tools in a box of its own.

Whether the thing runs in the car, a desk can't tell you.

![Car data screen in Ukrainian: engine 88 degrees, gearbox 64 degrees, battery 14.3 volts, fuel 30 litres, soot filter 35 percent, and a note about 2 errors](../../assets/screens/day-car.png)
*The car data screen. Drawn on a computer with demo data, including both errors.*

## Step 3: a stand-in for the unit

Phone apps on the car screen need two devices that talk to each other. For the newest parts I connected my real phone to a stand-in for the car unit. It catches mistakes in the conversation without a walk to the car.

Some things only the unit itself could settle. I tried OpenGL ES, which uses the graphics part of the chip. On the real unit its picture was less even than the one from GDI, the old way of drawing in Windows. GDI stayed. [The whole list of parts](/windows-ce-car-head-unit/#built-with) is on another page.

## Step 4: keep the factory system

It is still there, in Korean, and I can open it. The reversing camera still goes first.

<!-- media: photo-screen-front -->

## Step 5: read the log after the drive

A log is a plain list that a program writes about itself as it works. One drive lasted over an hour, with the phone's picture on the car's screen, and the log counted:

- 24,113 frames, which means single pictures
- 1 of them dropped
- A few frames per second

The log does not say which app was on the screen. How the picture travels is on [the phone page](/phone-apps-old-car-screen/).

## Step 6: keep two lists

One list is for what I have seen in the car. You can read it on [the main page](/). The other is for what only works outside the car so far, on the real phone with the stand-in:

- A video playing in the small window over Waze
- The phone's own hotspot as the connection
- The newer way of sending the picture

Things move from the second list to the first only by car.

## A checklist for your own project

1. Test on a computer before you go to the car.
2. Keep the factory system, and a way to open it.
3. Let the reversing camera go first.
4. Write a log on every drive.
5. Keep the two lists apart.
6. If it is a drawing, say it is a drawing.
7. Write down what you did not measure.

My own number seven: hours and money. I did not count either.

## Why there is no guide to the boot memory

The boot memory holds what the unit needs to start, and one mistake there can make it unusable. I tested on my own BF300. What the same steps would do to yours, I can't say, so I left them out.

## Who did what

The whole idea and the pace were mine, and so were the design and the debugging. The code was written by an AI, Claude: I told it what I wanted, and it put the program together.

For other people's projects of this kind, see [what a Windows CE car unit can still do](/windows-ce-car-head-unit/).
