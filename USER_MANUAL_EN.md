# SnapToPC User Manual

**R7.8.3 | December 15, 2026**

[Launch SnapToPC](https://munjojung.github.io/snaptopc/) · [한국어 매뉴얼](USER_MANUAL_KO.md)

## 1. Overview

SnapToPC is a web application that transfers photos and videos from smartphones to a PC and allows remote camera operation while viewing a live preview. Multiple phones can connect to one PC. No separate application installation is required.

## 2. Requirements

- PC: Chrome or Edge on Windows is recommended for direct folder saving.
- Smartphone: iPhone Safari or another browser supporting camera access and WebRTC.
- Internet connectivity and permission to use the phone camera and microphone.
- Start on the same Wi-Fi network. For remote networks, see Section 8.

## 3. First-time setup

1. Open https://munjojung.github.io/snaptopc/ on your PC.
2. Select the laptop/PC receiving mode.
3. In the photo and video receiving folder section, click the folder selection button.
4. Select `C:\Users\Quito\Pictures\snap2pc`, or another folder of your choice. Create the folder in Windows first if necessary.
5. Enable automatic saving upon receipt.
6. Scan the QR code on the PC using your phone camera and open the link.
7. Allow camera and microphone access and turn on the camera if necessary.
8. Select the phone in the connected devices list on the PC and check that the live preview appears.

If QR connection fails, open the same website on the phone, select the smartphone capture and transfer mode, enter the PC connection code and connect. When using TURN, use the QR code containing its configuration.

> The default folder path is an initial display value. Browser security requires you to select the actual folder at least once. The selection is remembered, but the browser may require you to select it again.

## 4. PC interface and remote capture

| Control | Purpose |
|---|---|
| Connection code and QR | Connect smartphones |
| Connected devices | View device name, camera direction and connection status; select a device |
| Live preview | View the selected phone camera |
| Switch camera | Switch between front and rear cameras; wait until switching completes |
| Preview OFF / ON | Stop or resume the PC preview |
| Take photo | Capture a photo immediately |
| Take photo in 5 seconds | Capture a photo after a countdown |
| Start recording | Record video; use the stop control to finish and transfer it |
| Received media list | Review files, filter by device, and save individually or in bulk |
| Event log | Review connection and operation status |

When multiple phones are connected, select the intended phone before remote capture. Live sharing is enabled by default. Uncheck **Allow live camera preview on PC** on the phone to stop sharing. Camera switching is restricted during recording or timer capture.

## 5. Five-second photo timer

1. Select the five-second photo timer on the PC or phone.
2. Watch the countdown, 5 → 4 → 3 → 2 → 1, in the center of the preview and prepare for the photo.
3. After five seconds, the phone captures the photo and transfers it using the existing transfer workflow.
4. To stop the timer, select Cancel during the countdown.
5. Check the received media list and the actual saved file on the PC.

The timer runs on the phone. The countdown is designed as a separate visual overlay so that it does not appear in the saved photo. A timer initiated from the PC reports its state back to the PC. PC synchronization for timers initiated directly on the phone has not been confirmed in this release.

## 6. Capture and transfer directly from the phone

- **Take photo:** capture immediately.
- **Start recording:** record video, then stop to transfer it.
- **Gallery selection:** select existing photos or videos to transfer.
- **Save latest file:** manually save the latest captured file on the phone when needed. Automatic phone downloads are disabled.
- **Transfer queue:** files captured while disconnected are temporarily stored in IndexedDB and transferred after reconnection. Use the queue transfer control if needed.

Do not clear browser site data while files remain in the queue. Browser storage is not a permanent backup.

### Using the app offline (Offline First)

1. Open R7.8.3 online first and allow its cache to initialize. Adding it to the home screen is optional.
2. Capture on the phone while the PC is off or the network is unavailable; files wait in the queue.
3. Close and reopen the app in airplane mode to verify offline startup.
4. Restore internet and PC connectivity, then verify queued transfers and actual PC disk saving.

The service worker also caches external CDN libraries. Offline startup is not guaranteed if initial caching fails or the browser evicts its cache. Do not clear site data.

## 7. Managing received files on the PC

When automatic saving is enabled and the selected folder is writable, received files are saved there. If automatic saving is disabled, save files manually from the received media list. Existing filenames are protected by adding suffixes such as `_1` and `_2`. This is not content-based duplicate detection.

**Transfer completion and successful disk saving are separate events.** If saving fails, select the folder again and retry saving from the current received media list. Verify actual files before closing the PC page because its current received list is not retained after closing. Browsers without the folder access API use the existing download method.

## 8. Remote network (LTE/5G) connection

TURN can be used when direct connectivity is difficult, including connections across different networks.

1. Open the external network (TURN) settings on the PC.
2. Enter a valid TURN Server URL, Username and Credential.
3. Enable TURN and save/apply the settings.
4. Select **Include external network (TURN) settings in QR**, then scan the newly generated QR code on the phone. No separate TURN entry is required on the phone.
5. Verify connectivity, capture and transfer.

TURN relays traffic only when selected as the connection path. A reachable server and valid credentials are required; usage charges may apply. Scan a fresh QR code after refreshing the phone page or changing TURN settings.

### Checking the actual connection route

Below the PC preview, **File transfer / control** and **Live preview** show separate routes, refreshed every two seconds.

| Display | Meaning |
|---|---|
| Local Direct | Direct host-to-host connection (Wi-Fi or wired, for example) |
| STUN/P2P Direct | Direct connection without relay |
| TURN Relay | Traffic is relayed through a TURN server |
| Checking / Unknown | Route statistics unavailable or connection pending |
| Off | Preview disabled |

TURN enabled does not force relay. Scanning a QR without TURN does not automatically disable previously saved phone TURN settings. STUN discovers addresses; TURN relays media. A 100 MB file produces about 200 MB of combined ingress and egress on a single TURN server. A 2 Mbps preview for one hour sends about 900 MB, or 1.8 GB combined at the relay (excluding overhead). Turn off the preview when not needed to save traffic. Automatic preview quality limiting is not implemented.

## 9. Troubleshooting

| Symptom | Action |
|---|---|
| QR connection fails | Check PC receiving mode, internet and connection code; scan a fresh QR |
| Black preview | Check phone camera permission, camera activation, sharing checkbox and PC preview setting |
| Slow camera switching | Finish recording or cancel the timer; wait for switching to complete |
| File missing on PC | Check automatic saving, selected folder and actual disk save status; retry saving |
| Files remain in phone queue | Restore PC connectivity and check transfer status |
| Remote network connection fails | Check TURN URL, credentials and server availability; scan a fresh QR |
| Latest features are missing | Refresh both browsers and verify the R7.8.3 version label |

If connecting persists or the preview fails, close both pages, reopen online, verify R7.8.3 and check ICE diagnostics in the event log. Do not clear site data.

## 10. Privacy and ending a session

Connect only to trusted PCs. QR codes may contain TURN credentials; Base64 encoding is not encryption. Do not share QR codes publicly. WebRTC traffic is encrypted, but a QR code alone does not guarantee strong user authentication.

Before ending a session, stop recording and timers, verify the transfer queue and PC disk saving, disable camera sharing and close the page.

## 11. Release and verification notes

The user confirmed R7.4 camera switching, capture and saving acceptance tests (6/6 PASS) and successful R7.5 timer capture. Actual device verification of the R7.6 centered countdown and absence of countdown digits in saved photos has not yet been recorded. Current LTE/5G TURN relay measurements and GitHub Pages deployment status also require separate confirmation.

R7.7 fixes bilingual labels; R7.8 adds offline startup; R7.8.1 cleans up incomplete connections; R7.8.2 improves preview recovery; R7.8.3 displays actual connection routes. The user confirmed R7.8.2 acceptance tests (5/5 PASS). Actual R7.8.3 route and offline restart tests have not been recorded.
