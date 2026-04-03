# Sonarr to Bangumi Episode Extractor

A specialized Tampermonkey userscript for **Sonarr** users. This tool scrapes episode metadata from your local Sonarr series detail tables and formats it for immediate batch import into **Bangumi**.

---

## Features

* **Sonarr Integration**: Custom-built to target Sonarr's internal table structures and CSS classes.
* **Intelligent Date Handling**: 
    * Parses relative air dates used by Sonarr (e.g., "Today", "Yesterday", "Monday").
    * Converts Australian/UK date formats ($DD/MM/YYYY$) into the required $YYYY-MM-DD$ format.
* **Clean Metadata**: Automatically identifies and strips "Season Finale" and "Series Finale" badges from episode titles.
* **One-Click Copy**: Injects a button directly into the Sonarr UI that formats data into the Bangumi pipe-delimited string: `Number|Title||Runtime|Date`.

---

## Installation

1.  Install the [Tampermonkey](https://www.tampermonkey.net/) extension.
2.  Open the Tampermonkey Dashboard and create a new script.
3.  Copy and paste the script code. 
4.  **Important**: Update the `@match` line to reflect your Sonarr IP address and port:
    ```javascript
    // @match        *://192.168.1.101:8989/*
    ```
5.  Save the script.

---

## Usage

1.  Open **Sonarr** and navigate to any Series page.
2.  Locate the **Extract Episode List for Bangumi** button appearing above the episode list table.
3.  Click the button. The text will change to **Copied!** when the data is ready.
4.  Go to the **Bangumi** episode batch edit page and paste the contents of your clipboard.

### Format Example
```text
1|Pilot||42|2026-03-30
2|The Discovery||42|2026-04-06
