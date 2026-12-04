# Pattern Game

Pattern Game is a seven-level drag-and-drop game. Players use stars and moons to match a red-and-blue reference pattern. Some levels start with all six boxes empty. Others ask players to fill three consecutive or spaced-out blanks.
## Play online

Open the published GitHub Pages link in Chrome. If you have access to the repository settings, open the [GitHub repository](https://github.com/ishikaghosh04/Digital-Child-Lab--Tablet-Game) and go to **Settings → Pages → Visit site**. Otherwise, ask the project owner for the published link.

1. Drag a star or moon into each empty box. To change a placement, drop another shape into the same box.
2. Press **Check** once all boxes are filled. The game saves the submission, displays “Thanks for trying,” and advances regardless of correctness.
3. Use **Reset level** to clear your placements and restart the timer for the current level.

## Download and run on Windows

1. Open the [GitHub repository](https://github.com/ishikaghosh04/Digital-Child-Lab--Tablet-Game), select **Code → Download ZIP**, and extract the ZIP. If you already have a local copy, use that folder.
2. In VS Code, open the folder containing `index.html`. Select **Terminal → New Terminal**.
3. With **Node.js** installed, run this command in PowerShell.

   ```powershell
   npx.cmd --yes http-server . -a 127.0.0.1 -p 8000 -c-1
   ```

   The first run may require internet access to download the preview server.
4. Open [http://localhost:8000/](http://localhost:8000/) in Chrome. Keep the terminal open while you play. Press **Ctrl+C** in the terminal to stop the server.

**VS Code alternative:** If you already use the Live Server extension, right-click `index.html` and select **Open with Live Server**.

> [!NOTE]
> Use localhost to test your local changes and CSV export. GitHub Pages runs the published version.

## Install on Android and test offline

Both icon files are included beside `index.html`. The images were last checked at **480 × 482 px**. Before testing installation, export them at the dimensions below and publish the corrected files.

| Filename | Required dimensions |
| --- | --- |
| `icon-192.png` | 192 × 192 px |
| `icon-512.png` | 512 × 512 px |

1. Open the published **HTTPS** link in Chrome on Android.
2. Tap Chrome’s **⋮** menu, then choose **Install** or **Add to Home screen**.
3. Open the game from its new icon while still online so it can cache the game files.
4. Turn on **airplane mode**, make sure Wi-Fi is off, then close and reopen the game from its icon.
5. Play all seven levels and export the results while offline. Check that the CSV contains seven data rows with the same `sessionId`.

## See or download the results

1. Submit at least one level using **Check**.
2. Below the game, open **Researcher tools → Export CSV**.
3. Find `pattern-planet-results.csv` in Chrome’s **Downloads** or your device’s Downloads folder. Open it in Excel or another spreadsheet program.

The game saves one row per submitted level in the browser’s local database. A complete playthrough gives **seven rows with the same `sessionId`**. The export includes all saved sessions for that browser and site. Localhost and GitHub Pages keep their results separately. Reopening the game starts a new session while earlier submissions remain available as long as the browser data is intact.

### CSV fields

| CSV field | Meaning |
| --- | --- |
| `sessionId`, `gameVersion`, `submittedAt` | Playthrough identifier, game version, and submission timestamp |
| `level`, `task`, `pattern`, `blankPositions` | Puzzle shown and boxes the player needed to fill, numbered 1–6 |
| `firstChoice`, `firstResponseTime` | First successfully placed shape and seconds from level load to that placement |
| `completionTime` | Seconds from level load to pressing **Check** with all blanks filled |
| `correct`, `answer` | Whether the answer matched and the full six-box answer, including given shapes |

### View a submission in Chrome DevTools

On Windows, press **F12** and open the **Console** tab before submitting a level. Each saved submission also appears there.
