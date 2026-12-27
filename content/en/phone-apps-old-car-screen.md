---
title: "Phone apps on an old car screen without Android Auto"
description: "How my 2014 car shows Android phone apps on its built-in navigation screen: a virtual display through Shizuku, touch sent back, a few frames per second."
url: /phone-apps-old-car-screen/
lang: en
hreflang_group: none
schema: [TechArticle, BreadcrumbList]
main_image: assets/screens/site-home.png
date_checked: 2026-12-27
---

# Phone apps on an old car screen, without Android Auto

The navigator in my car runs Windows and came with Korean menus. Now it also shows Waze, which really runs on my phone.

An Android phone opens a second display, 1024x498, and sends its picture to the car unit. I touch the car's screen, and the touch goes back to the phone. All this at a few frames per second, so video is for passengers or a parked car.

It works on my FineDrive BF300, in my car. It is not Android Auto or CarPlay, and there is no app to download.

## A second display, not a copy of the phone

The phone keeps its own screen for itself. For the car it opens another one, wide like the car's, and the apps go there.

The car screen has 600 lines from top to bottom:

- The phone's picture is 1024x498, shown one to one. Nothing is stretched or shrunk.
- My dock with the buttons takes the other 102 of the 600 lines.

The car unit draws the dock itself. Everything above it comes from the phone.

My app on the phone does the work, and it is written in Kotlin. Android will not let just any app open a display and put other apps on it. Shizuku, a tool that lends an app extra rights, gets it past that point. The picture then goes over Wi-Fi as MJPEG, which is just one JPEG after another. The rest is in [the table of what it is built with](/windows-ce-car-head-unit/#built-with).

<!-- media: photo-hand-dock -->

## Seen in the car: one drive

One drive lasted over an hour, with the phone's picture on the screen. The unit's log counted 24,113 frames, or single pictures, and 1 dropped.

That sounds like a lot until you divide it by the time. It comes to a few frames per second.

## Seen in the car: the film of 27 December 2026

The phone connected by itself after a few seconds. Then you can see:

- **The tiles** for YouTube, music, Waze and the browser.
- **Waze**, opened from my dock.
- **A Back button** on the dock.
- **A small window over Waze.** It opens, moves and closes. The page inside had not loaded.

<!-- media: video-phone -->

## Not yet seen in the car

These have run only on the phone, with a stand-in for the car unit:

- **A video playing in the small window over Waze.** I have seen the window itself, but no video in it yet.
- **The phone's own hotspot** as the link between phone and unit.
- **A newer way of sending the picture** than the one in the drive above.

![A test picture of the planned layout: a dark street map with a light blue route fills the screen, a small video window with mountains sits in the upper right corner, and the row of buttons below has Navigation open, in Ukrainian](../../assets/screens/site-nav-video.png)
*How it should look. Drawn on a computer, with a made-up map and video.*

## If you want real Android Auto

Android Auto is Google's own system. It needs a car or a car unit that supports it. Before you start on anything like mine, check two things:

1. Does your car or unit already support Android Auto? The manual or the maker's site should say.
2. Does your phone meet [Google's requirements for Android Auto](https://support.google.com/androidauto/answer/6348019?hl=en)? On 27 December 2026 that page asked for Android 11 or higher and an active data plan.

If both answers are yes, you don't need any of this.

## If your unit is an old one

Mine runs Windows Embedded Compact 7, from the Windows CE family. On the page about [Windows CE car units](/windows-ce-car-head-unit/) I list what else it does, with links to other owners' projects. One of them is for Android Auto. The tests are in [how it was made](/how-it-was-made/), and the short version of everything is on [the home page](/).
