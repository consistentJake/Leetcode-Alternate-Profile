This project uses the [Delivery Hero Recommendation Dataset](https://github.com/deliveryhero/dh-reco-dataset) — a food delivery dataset for building and evaluating recommendation systems.

# LeetCode Helper Scripts

A collection of Tampermonkey scripts designed to enhance your LeetCode problem-solving workflow by automating problem management and tracking your progress.
Please visit https://www.tampermonkey.net/ and install the Tampermonkey extension to your browser first, then add these scripts.

## 📋 What Problems Do These Scripts Solve?

When working through LeetCode problems, there are some limitations:
1. They deleted one of my favorite features, `Sessions`, where I could create a new session to reset progress and still keep my old progress in different sessions.
This means each time you want to restart your journey on LeetCode, your new progress will mix with old progress.
This means either you create a new LeetCode account, or you keep track of your progress in your mind.

Therefore, I created multiple scripts to help you easily:
1. **Bulk Add Problems**: Bulk copy and add multiple problems to a custom list at once, especially useful when you get tired of manually adding company problem lists one by one
2. **Track Progress** - LeetCode doesn't provide checkboxes or progress tracking for custom problem lists
3. **Persist Data** - Keep your progress in browser cache and make it downloadable, so you will keep your progress even your restart your PC, or you can copy the progress snapshot to a different PC.

These scripts automate these operations and save you significant time!

## 🛠️ Scripts Overview

### 1. LeetCode Helper (`leetcode-helper.user.js`)
**Problem Solved:** Quickly collect all problem IDs from any LeetCode page

**Features:**
- Adds a floating "Collect IDs" button on all LeetCode pages
- Extracts problem IDs from the current page
- Copy IDs to clipboard with one click
- Download IDs as a JSON file with timestamp

**Use Case:** You're browsing a problem list or search results and want to quickly grab all the problem IDs for later use.

### 2. LeetCode Auto Add (`leetcode-auto-add.user.js`)
**Problem Solved:** Bulk add multiple problems to a custom list without clicking each one manually

**Features:**
- Adds an "Auto Add from Clipboard" button in the "Add Questions" dialog
- Reads problem IDs from your clipboard (supports comma, space, or newline separated)
- Automatically searches and selects each problem
- Shows real-time progress and handles errors gracefully
- Skips problems already in the list

**Use Case:** You have a list of problem IDs (from LeetCode Helper or elsewhere) and want to add them all to a custom list in one go.

### 3. LeetCode Problem Tracker (`leetcode-problem-tracker.user.js`)
**Problem Solved:** Track which problems you've completed in custom lists

**Features:**
- Adds checkboxes next to each problem in your custom lists
- Displays completion badges for finished problems
- Shows a progress panel with statistics (completed/total)
- Data persists in browser localStorage
- Export/import functionality to backup your progress
- Progress bar visualization

**Use Case:** You're working through a curated problem list and want to track which ones you've finished.

## 🚀 Installation

### Prerequisites
You need a userscript manager extension installed in your browser:
- [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Firefox, Safari, Edge)
- [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Firefox, Edge)
- [Greasemonkey](https://www.greasespot.net/) (Firefox only)

### Steps

1. Install a userscript manager (recommended: Tampermonkey)

2. Install the scripts by clicking on them in your userscript manager:
   - Open Tampermonkey dashboard
   - Click "Create a new script"
   - Copy and paste the entire content of each `.user.js` file
   - Save (Ctrl+S or Cmd+S)

3. Repeat for all three scripts you want to use

## 📖 Usage Guide

### Workflow Example: Creating a Custom Problem List

Here's how these scripts work together:

#### Step 1: Collect Problem IDs
1. Navigate to any LeetCode page with problems (e.g., search results, problem lists)
2. Click the **"Collect IDs"** button (appears in top-right corner)
3. Review the collected IDs
4. Click **"Copy to Clipboard"**

#### Step 2: Add Problems to Your List
1. Go to your custom list page on LeetCode
2. Click "Add Questions" to open the dialog
3. Click **"🚀 Auto Add from Clipboard"** button
4. Confirm the list of problems to add
5. Watch as the script automatically adds all problems

#### Step 3: Track Your Progress
1. Open your custom problem list
2. You'll see checkboxes next to each problem
3. Mark problems as complete by checking the box
4. View your progress in the stats panel (top-right)
5. Export your progress data for backup

### Individual Script Usage

#### LeetCode Helper

```
1. Navigate to any LeetCode page with problems
2. Click "Collect IDs" button (floating in top-right)
3. Choose an action:
   - "Copy to Clipboard" - Copy IDs as comma-separated list
   - "Download JSON" - Save as JSON file with metadata
```

**Supported ID Formats:**
- Comma-separated: `1, 2, 15, 150`
- Space-separated: `1 2 15 150`
- Newline-separated (one per line)

#### LeetCode Auto Add

```
1. Copy problem IDs to clipboard (from LeetCode Helper or manually)
   Example: "609, 636, 1236, 1242"

2. Go to your custom list: https://leetcode.com/problem-list/your-list-id

3. Click "Add Questions" button

4. In the dialog, click "🚀 Auto Add from Clipboard"

5. Review the confirmation dialog

6. Click OK to start the automation

7. Wait for completion - the script will:
   - Search for each problem
   - Select it automatically
   - Skip if already added
   - Show real-time progress
```

#### LeetCode Problem Tracker

```
1. Navigate to a problem list: https://leetcode.com/problem-list/*

2. You'll see:
   - Checkboxes next to each problem
   - A stats panel showing your progress

3. Check off problems as you complete them

4. Use the stats panel buttons:
   - "Export Data" - Download your progress as JSON
   - "Import Data" - Restore from a backup
   - "Clear All" - Reset all progress (with confirmation)
```

## 🎯 Tips & Best Practices

1. **Create Targeted Lists** - Use LeetCode Helper to collect problems from specific topics or difficulty levels

2. **Backup Your Progress** - Regularly export your tracker data to avoid losing progress

3. **Batch Processing** - Collect IDs from multiple sources before adding them all at once

4. **Problem Grouping** - Create separate lists for different topics (e.g., "Arrays", "Dynamic Programming")

5. **Cross-Browser Sync** - Export tracker data from one browser and import to another to sync progress

## ⚠️ Known Limitations

- **Auto Add Script**: Requires the "Add Questions" dialog to be open manually first
- **Tracker Script**: Only works on problem list pages (`/problem-list/*`)
- **Browser Storage**: Tracker data is stored locally per browser (use export/import to sync)
- **LeetCode Updates**: Scripts may break if LeetCode significantly changes their HTML structure

## 🔧 Troubleshooting

**Script buttons don't appear:**
- Refresh the page
- Check that the script is enabled in Tampermonkey
- Verify you're on the correct LeetCode URL pattern

**Auto Add not working:**
- Ensure clipboard contains valid problem IDs (numbers only)
- Check browser console (F12) for error messages
- Make sure the "Add Questions" dialog is fully loaded

**Tracker checkboxes missing:**
- Confirm you're on a `/problem-list/` URL
- Wait a few seconds for the page to fully load
- Try scrolling to trigger the script

## 📝 License

These scripts are provided as-is for personal use. Feel free to modify and share.

## 🤝 Contributing

Found a bug or have a feature request? Contributions are welcome!

## ⭐ Credits

Created to streamline LeetCode practice and problem management workflows.
