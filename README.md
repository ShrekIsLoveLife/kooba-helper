# kooba-helper

A userscript for [abook.link](https://abook.link). Once you've thanked a release, it adds a row under the search string:

- **Find:** NZBIndex and Binsearch searches for that string. **NZBLNK** hands the title, search string and password to NZBDonkey or nzb-monkey-go in one click.
- **Copy title** copies the thread title.
- **NZBDonkey text** shows the title, search string and password together. Right click it and choose Get NZB file.

![The kooba-helper row under a thanked release](docs/img/unlocked.png)

The forum moved to new software in December 2026, and the older versions of this script stopped working. This one works with the new forum.

## Install

1. Install Tampermonkey or Violentmonkey from your browser's add-on store.
2. Open https://raw.githubusercontent.com/Nomadcxx/kooba-helper/master/kooba-helper.user.js and press **Install**.

Tampermonkey checks this repo for updates by itself. Installing this replaces goobergoblin's Greasy Fork version. If you still have Shrek's older copy, delete it from the Tampermonkey dashboard so you don't get two rows.

## Bookmarklet

If you'd rather not run a script manager, drag the link on [the bookmarklet page](https://nomadcxx.github.io/kooba-helper/bookmarklet.html) to your bookmarks bar and click it on abook.link. It runs the same code, but you have to click it again each time you reload the page.

## Not part of the forum

The forum never links to indexers. This script adds those links in your own browser, and you choose to install it. Problems or ideas go in the [kooba-helper thread](https://abook.link/d/43249).

## Credits

- Shrek, rhymesagainsthumanity and pushr wrote the original. pushr made the first Chrome extension. Shrek's BTC: 1ANyHwihu9dL2CZ9LUZ48FdYTzyz8CCCFf
- goobergoblin reworked the password detection in 2025 and kept it on Greasy Fork.
- I (nomadx) ported it to the new forum.
