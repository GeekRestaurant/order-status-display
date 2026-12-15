# Order Status Display

A full-screen TV display for the restaurant system. It shows customer order numbers in three columns: **PAYMENT**, **PREPARING** and **READY**. The screen is public and read-only, so it needs no API key.

## How it works

- Calls `GET /api/v1/display/orders` every 4 seconds.
- Puts each order number in the column named in its `column` field.
- If a request fails, the last good data stays on screen. When the next request works, the screen updates again.
- An order that is no longer in the data disappears from the screen.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure: three columns |
| `style.css` | Full-screen layout, large text, colour palette |
| `logic.js` | Grouping orders by column and handling failed requests (no page code, so it can be tested) |
| `app.js` | Polling and drawing the orders on the page |
| `test.js` | Automated tests |

## Requirements

- Node.js 20 or newer (only for running the tests and the mock server)
- A web browser

## Run it

1. Start the mock server from the Documentation repo:
   ```
   cd Documentation/mock-server
   node mock-server.js
   ```
2. Open `index.html` in a browser (double-click it, or run `start index.html` on Windows).
3. You should see A1001 under PAYMENT, A1002 and A1003 under PREPARING, and A1004 under READY.

## Change the API address

The base URL is one constant at the top of `app.js`:

```js
const BASE_URL = "http://localhost:3001";
```

Change only this line to switch from the mock server to the real system. The polling interval is `POLL_MS` in the same file.

## Run the tests

```
node --test test.js
```

No installation is needed.

## Test cases

| # | Type | What it checks | Expected result |
|---|---|---|---|
| 1 | Positive | An order moves from PREPARING to READY | It leaves PREPARING and appears in READY |
| 2 | Positive | A completed order is removed from the data | It disappears from the screen |
| 3 | Negative | The request fails | The last good data stays on screen |
| 4 | Positive | A request works after a failure | The screen updates with the new data |
| 5 | Negative | A request fails and the app reports it | `ok = false`, last data kept, Reconnecting badge shows |
| 6 | Positive | A request works | `ok = true`, new data shown, badge hidden |
| 7 | Positive | An order newly enters READY | It is highlighted with a pulse |
| 8 | Positive | READY did not change | Nothing is highlighted |
| 9 | Negative | The server answers with HTTP 500 | The last good data stays on screen |

Manual check: stop the mock server with Ctrl + C. The orders stay on screen. Start it again and the display keeps working.

## Features

- If the server cannot be reached, the last orders stay on screen and a "Reconnecting..." badge appears. It disappears when the server is back.
- A newly READY order pulses to attract attention.
- Cards shrink and use more columns when there are many orders.

## Stop it

Click the server terminal and press Ctrl + C.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Reconnecting..." never goes away | The API is not reachable. Check that the server is running and `BASE_URL` is correct. |
| Columns are empty | Press F12 and look for red errors in the Console tab. |
| Console shows a CORS error | Ask the Kong member to enable CORS, or open the page with Live Server. |

## Security notes

- The page is read-only: it only sends GET requests and has no buttons or inputs.
- It shows public order numbers only, with no names, items or prices.
- No passwords or keys are stored in this project.

## Colour palette

 Colours follow the Grazia kiosk design (Deep Wine, Midnight Black, Antique Gold, Dark Espresso, Warm Champagne). They are defined as variables at the top of style.css.

## Known issues and bugs

| ID | Problem | Cause | Fix | Result |
|---|---|---|---|---|
| BUG-001 | "Nothing yet, darling" did not show in an empty column | `app.js` added a "No orders" element, so the list was no longer empty and the CSS `:empty` rule could not apply | Removed that code from `app.js` | Fixed |

Any difference between the mock server and `api/API-CONTRACT.md` is logged here too.