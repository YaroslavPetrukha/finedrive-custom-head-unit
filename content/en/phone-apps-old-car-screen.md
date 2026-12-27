---
title: "Phone apps on an old car screen without Android Auto"
description: "How one 2014 car shows Android phone apps on its built-in navigation screen: a virtual display through Shizuku, touch sent back, a few frames per second."
url: /phone-apps-old-car-screen/
lang: en
hreflang_group: none
schema: [TechArticle, BreadcrumbList]
main_image: assets/screens/site-home.png
date_checked: 2026-12-27
---

# Phone apps on an old car screen, without Android Auto

This Korean navigation unit runs Windows. The apps on its screen run on an Android phone.

Yes, on one unit we did it. An Android phone opens a separate landscape display of 1024x498 and sends that picture to the unit. Touches go back to the phone. It runs at a few frames per second, it is not Android Auto or CarPlay, and there is no app to download.

**The limits:** one FineDrive BF300 in one car. Video is for passengers or a parked car.

## A second display, not a copy of the phone

The phone opens a second display that is separate from its own screen. It is wide, like the car's, and the apps open there.

The car screen has 600 lines from top to bottom:

- The phone's picture is 1024x498, shown one to one. Nothing is stretched or shrunk.
- Our dock with buttons takes the other 102 of the 600 lines.

So the dock is drawn by the car unit, and everything above it comes from the phone. Touch the upper part, and the touch is sent to the phone.

On the phone this is the work of our own app, written in Kotlin. It opens the second display as an Android virtual display, with the help of Shizuku, a tool that gives an app rights it would not get on its own. The picture goes to the car unit over Wi-Fi as MJPEG, a row of separate JPEG pictures, and each touch goes back to the phone. The other parts are in [the table of what it is built with](/windows-ce-car-head-unit/#built-with).

<!-- media: photo-hand-dock -->

## Seen in the car: one drive

One drive with the phone's picture on the screen lasted over an hour. The unit's own log counted 24,113 frames, or single pictures, and 1 dropped.

That is a few frames per second, so do not expect smooth video.

## Seen in the car: the film of 27 December 2026

The phone connected by itself after a few seconds. The film then shows:

- **The tiles** for YouTube, music, Waze and the browser.
- **Waze**, opened from our dock.
- **A Back button** on the dock.
- **A small window over Waze.** It opens, moves and closes. The page inside it had not loaded.

<!-- media: video-phone -->

## Not yet seen in the car

These parts have run only on the phone, with a stand-in for the car unit:

- **A video playing in the small window over Waze.** The window itself has been seen, a video in it has not. For passengers or a parked car only.
- **The phone's own hotspot** as the link between phone and unit.
- **A newer way of sending the picture** than the one in the drive above.

![A test picture of the planned layout: a dark street map with a light blue route fills the screen, a small video window with mountains sits in the upper right corner, and the row of buttons below has Navigation open, in Ukrainian](../../assets/screens/site-nav-video.png)
*A layout test with a made-up map and video, not a photo from the car. Demo data, drawn on a computer. Interface text in Ukrainian.*

## If you want real Android Auto

Android Auto is Google's own system. It needs a car or a car unit that supports it. Before you spend time on anything like our project, check two things:

1. Does your car or unit already support Android Auto? The manual or the maker's site should say.
2. Does your phone meet [Google's requirements for Android Auto](https://support.google.com/androidauto/answer/6348019?hl=en)? On 27 December 2026 that page asked for Android 11 or higher and an active data plan.

If both answers are yes, you do not need what we made.

## If your unit is an old one

Ours runs Windows Embedded Compact 7, from the Windows CE family. The page on [Windows CE car units](/windows-ce-car-head-unit/) says what else this one does and links to other owners' projects, including one for Android Auto. [How it was made](/how-it-was-made/) covers the tests, step by step. For the project as a whole, go to [the home page](/).
