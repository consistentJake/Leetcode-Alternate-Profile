// ==UserScript==
// @name         LeetCode Auto Add Problems
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Automatically add problems to list by ID from clipboard
// @author       You
// @match        https://leetcode.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    let isRunning = false;
    let statusDiv = null;

    // Wait for an element to appear in the DOM
    function waitForElement(selector, timeout = 5000) {
        return new Promise((resolve, reject) => {
            const startTime = Date.now();

            const checkElement = () => {
                const element = document.querySelector(selector);
                if (element) {
                    resolve(element);
                } else if (Date.now() - startTime > timeout) {
                    reject(new Error(`Timeout waiting for element: ${selector}`));
                } else {
                    setTimeout(checkElement, 100);
                }
            };

            checkElement();
        });
    }

    // Wait for search results to update
    function waitForResults(previousCount, timeout = 3000) {
        return new Promise((resolve) => {
            const startTime = Date.now();

            const checkResults = () => {
                const results = document.querySelectorAll('body > div:nth-of-type(7) > div > div:nth-of-type(3) > a');

                if (results.length > 0 && results.length !== previousCount) {
                    // Add random jitter (200-400ms) for stability and human-like behavior
                    const jitter = 200 + Math.random() * 200;
                    setTimeout(() => resolve(results), jitter);
                } else if (Date.now() - startTime > timeout) {
                    resolve(results); // Return whatever we have
                } else {
                    setTimeout(checkResults, 100);
                }
            };

            checkResults();
        });
    }

    // Update status message
    function updateStatus(message, type = 'info') {
        if (statusDiv) {
            const colors = {
                info: '#2196F3',
                success: '#4CAF50',
                error: '#f44336',
                warning: '#FF9800'
            };
            statusDiv.style.color = colors[type] || colors.info;
            statusDiv.textContent = message;
        }
        console.log(`[Auto Add] ${message}`);
    }

    // Main automation function
    async function autoAddProblems(problemIds) {
        if (isRunning) {
            updateStatus('Already running!', 'warning');
            return;
        }

        isRunning = true;
        updateStatus(`Starting to add ${problemIds.length} problems...`, 'info');

        try {
            // Find the search input in the "Add Questions" dialog
            const searchInput = await waitForElement('body > div:nth-of-type(7) > div > div:nth-of-type(2) > div > input');

            let successCount = 0;
            let failedIds = [];

            for (let i = 0; i < problemIds.length; i++) {
                const problemId = problemIds[i].trim();
                if (!problemId) continue;

                updateStatus(`Processing ${i + 1}/${problemIds.length}: Problem ${problemId}...`, 'info');
                console.log(`[Auto Add] Processing ID ${i + 1}/${problemIds.length}: ${problemId}`);

                try {
                    // Get React's native setter for input values
                    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;

                    // Step 1: Clear the search input
                    console.log(`[Auto Add] Clearing search bar...`);
                    nativeInputValueSetter.call(searchInput, '');
                    searchInput.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
                    searchInput.dispatchEvent(new Event('change', { bubbles: true }));
                    await new Promise(resolve => setTimeout(resolve, 300));

                    // Get current result count
                    const currentResults = document.querySelectorAll('body > div:nth-of-type(7) > div > div:nth-of-type(3) > a');
                    const previousCount = currentResults.length;

                    // Step 2: Type the problem ID and search
                    console.log(`[Auto Add] Searching for problem ID: ${problemId}`);
                    nativeInputValueSetter.call(searchInput, problemId);

                    // Dispatch multiple events to ensure React picks up the change
                    searchInput.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
                    searchInput.dispatchEvent(new Event('change', { bubbles: true }));
                    searchInput.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true }));
                    searchInput.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, cancelable: true }));

                    // Step 3: Wait for search results to update
                    const results = await waitForResults(previousCount);
                    console.log(`[Auto Add] Found ${results.length} results for ID ${problemId}`);

                    if (results.length === 0) {
                        updateStatus(`No results found for problem ${problemId}`, 'warning');
                        failedIds.push(problemId);
                        continue;
                    }

                    // Step 4: Click the first result's checkbox
                    const firstResultButton = results[0].querySelector('div > div:nth-of-type(3) > button');

                    if (firstResultButton) {
                        // Check if already selected (has data-state="checked")
                        const isChecked = firstResultButton.getAttribute('data-state') === 'checked';

                        if (!isChecked) {
                            console.log(`[Auto Add] Clicking to select problem ${problemId}`);
                            firstResultButton.click();
                            successCount++;
                            updateStatus(`✓ Added problem ${problemId} (${successCount}/${problemIds.length})`, 'success');
                        } else {
                            console.log(`[Auto Add] Problem ${problemId} already selected, skipping`);
                            updateStatus(`⊙ Problem ${problemId} already selected`, 'info');
                            successCount++;
                        }
                    } else {
                        updateStatus(`Could not find select button for problem ${problemId}`, 'error');
                        failedIds.push(problemId);
                    }

                    // Step 5: Clear search bar after clicking (before moving to next)
                    console.log(`[Auto Add] Clearing search bar after processing ID ${problemId}`);
                    nativeInputValueSetter.call(searchInput, '');
                    searchInput.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
                    searchInput.dispatchEvent(new Event('change', { bubbles: true }));

                    // Small delay with jitter between problems (300-600ms)
                    const delayJitter = 300 + Math.random() * 300;
                    await new Promise(resolve => setTimeout(resolve, delayJitter));

                } catch (error) {
                    console.error(`[Auto Add] Error processing problem ${problemId}:`, error);
                    updateStatus(`Error processing problem ${problemId}: ${error.message}`, 'error');
                    failedIds.push(problemId);
                }
            }

            // Clear search input at the end
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
            nativeInputValueSetter.call(searchInput, '');
            searchInput.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
            searchInput.dispatchEvent(new Event('change', { bubbles: true }));

            // Final status
            if (failedIds.length === 0) {
                updateStatus(`✓ Successfully added all ${successCount} problems!`, 'success');
            } else {
                updateStatus(`Completed: ${successCount} added, ${failedIds.length} failed: ${failedIds.join(', ')}`, 'warning');
            }

        } catch (error) {
            updateStatus(`Error: ${error.message}`, 'error');
        } finally {
            isRunning = false;
        }
    }

    // Parse problem IDs from text
    function parseProblemIds(text) {
        // Split by common delimiters: comma, space, newline
        // Handles formats like: "609, 636, 1236, 1242" or "609 636 1236 1242" or "609\n636\n1236"
        const ids = text.split(/[,\s\n]+/)
            .map(id => id.trim())
            .filter(id => id && /^\d+$/.test(id)); // Only keep numeric IDs

        console.log('[Auto Add] Parsed IDs from clipboard:', ids);
        return [...new Set(ids)]; // Remove duplicates
    }

    // Add automation button to the "Add Questions" dialog
    function addAutomationButton() {
        // Look for the "Add Questions" dialog
        const addQuestionsDialog = document.querySelector('body > div:nth-of-type(7) > div > div:nth-of-type(2)');

        if (!addQuestionsDialog || document.getElementById('auto-add-container')) {
            return; // Already added or dialog not found
        }

        // Create container for our button
        const container = document.createElement('div');
        container.id = 'auto-add-container';
        container.style.cssText = `
            margin-top: 10px;
            padding: 10px;
            border-top: 1px solid #e0e0e0;
        `;

        // Create button
        const autoAddBtn = document.createElement('button');
        autoAddBtn.textContent = '🚀 Auto Add from Clipboard';
        autoAddBtn.style.cssText = `
            width: 100%;
            padding: 8px 16px;
            background-color: #4CAF50;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 500;
            font-size: 14px;
            transition: background-color 0.2s;
            margin-bottom: 8px;
        `;
        autoAddBtn.onmouseover = () => autoAddBtn.style.backgroundColor = '#45a049';
        autoAddBtn.onmouseout = () => autoAddBtn.style.backgroundColor = '#4CAF50';

        // Create status display
        statusDiv = document.createElement('div');
        statusDiv.style.cssText = `
            font-size: 12px;
            color: #666;
            min-height: 20px;
            text-align: center;
        `;
        statusDiv.textContent = 'Click to read problem IDs from clipboard';

        // Button click handler
        autoAddBtn.addEventListener('click', async () => {
            try {
                const clipboardText = await navigator.clipboard.readText();
                console.log('[Auto Add] Reading from clipboard:', clipboardText);

                const problemIds = parseProblemIds(clipboardText);

                if (problemIds.length === 0) {
                    updateStatus('No valid problem IDs found in clipboard!', 'error');
                    console.error('[Auto Add] No valid IDs found in clipboard text:', clipboardText);
                    return;
                }

                updateStatus(`Found ${problemIds.length} problem IDs: ${problemIds.slice(0, 5).join(', ')}${problemIds.length > 5 ? '...' : ''}`, 'info');

                // Confirm with user
                const proceed = confirm(`Add ${problemIds.length} problems?\n\nIDs: ${problemIds.join(', ')}`);
                if (proceed) {
                    console.log('[Auto Add] Starting automation for IDs:', problemIds);
                    await autoAddProblems(problemIds);
                } else {
                    console.log('[Auto Add] User cancelled operation');
                    updateStatus('Operation cancelled by user', 'info');
                }

            } catch (error) {
                console.error('[Auto Add] Failed to read clipboard:', error);
                updateStatus(`Failed to read clipboard: ${error.message}`, 'error');
            }
        });

        container.appendChild(autoAddBtn);
        container.appendChild(statusDiv);

        // Insert after the search input container
        addQuestionsDialog.appendChild(container);
    }

    // Observer to detect when "Add Questions" dialog appears
    const observer = new MutationObserver(() => {
        addAutomationButton();
    });

    // Start observing
    function startObserving() {
        if (document.body) {
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
            // Try to add button immediately if dialog is already open
            addAutomationButton();
        } else {
            setTimeout(startObserving, 100);
        }
    }

    // Initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startObserving);
    } else {
        startObserving();
    }

    console.log('[LeetCode Auto Add] Script loaded and ready!');
})();
