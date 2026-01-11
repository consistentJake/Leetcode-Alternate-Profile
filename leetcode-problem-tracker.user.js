// ==UserScript==
// @name         LeetCode Problem Tracker
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Track your progress on LeetCode problem lists with local storage
// @author       You
// @match        https://leetcode.com/problem-list/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const STORAGE_KEY = 'leetcode_problem_tracker';

    // Get completion status from localStorage
    function getCompletionData() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    }

    // Save completion status to localStorage
    function saveCompletionData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    // Extract problem ID from text like "735. Asteroid Collision"
    function extractProblemId(text) {
        const match = text.match(/^(\d+)\./);
        return match ? match[1] : null;
    }

    // Create checkbox element
    function createCheckbox(problemId, isChecked) {
        const container = document.createElement('div');
        container.style.cssText = 'display: inline-flex; align-items: center; margin-right: 8px; cursor: pointer;';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = isChecked;
        checkbox.style.cssText = 'cursor: pointer; width: 16px; height: 16px; margin-right: 4px;';
        checkbox.dataset.problemId = problemId;

        container.appendChild(checkbox);
        return container;
    }

    // Create completed badge
    function createCompletedBadge() {
        const badge = document.createElement('span');
        badge.textContent = '✓ Completed';
        badge.style.cssText = `
            display: inline-block;
            margin-left: 8px;
            padding: 2px 8px;
            background-color: #10b981;
            color: white;
            font-size: 11px;
            font-weight: 600;
            border-radius: 12px;
            vertical-align: middle;
        `;
        badge.className = 'completion-badge';
        return badge;
    }

    // Process a problem element
    function processProblemElement(element) {
        // Skip if already processed
        if (element.dataset.trackerProcessed) {
            return;
        }
        element.dataset.trackerProcessed = 'true';

        const problemText = element.textContent.trim();
        const problemId = extractProblemId(problemText);

        if (!problemId) {
            return;
        }

        const completionData = getCompletionData();
        const isCompleted = completionData[problemId] || false;

        // Create checkbox
        const checkboxContainer = createCheckbox(problemId, isCompleted);

        // Add checkbox before the text
        const parent = element.parentElement;
        if (parent) {
            parent.style.display = 'flex';
            parent.style.alignItems = 'center';
            parent.insertBefore(checkboxContainer, element);
        }

        // Add completed badge if problem is completed
        if (isCompleted) {
            const badge = createCompletedBadge();
            element.appendChild(badge);
        }

        // Add event listener for checkbox
        const checkbox = checkboxContainer.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', (e) => {
            e.stopPropagation();
            const completionData = getCompletionData();
            const isChecked = e.target.checked;

            if (isChecked) {
                completionData[problemId] = true;
                // Add badge
                const existingBadge = element.querySelector('.completion-badge');
                if (!existingBadge) {
                    const badge = createCompletedBadge();
                    element.appendChild(badge);
                }
            } else {
                delete completionData[problemId];
                // Remove badge
                const badge = element.querySelector('.completion-badge');
                if (badge) {
                    badge.remove();
                }
            }

            saveCompletionData(completionData);
        });
    }

    // Find and process all problem elements
    function processAllProblems() {
        const problemElements = document.querySelectorAll('div.ellipsis.line-clamp-1');
        problemElements.forEach(element => {
            // Only process elements that contain problem numbers
            if (/^\d+\./.test(element.textContent.trim())) {
                processProblemElement(element);
            }
        });
    }

    // Create stats panel
    function createStatsPanel() {
        const existingPanel = document.getElementById('tracker-stats-panel');
        if (existingPanel) {
            existingPanel.remove();
        }

        const panel = document.createElement('div');
        panel.id = 'tracker-stats-panel';
        panel.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: white;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            padding: 12px 16px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 9999;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            min-width: 200px;
        `;

        const completionData = getCompletionData();
        const completedCount = Object.keys(completionData).length;

        const problemElements = document.querySelectorAll('div.ellipsis.line-clamp-1');
        let totalCount = 0;
        problemElements.forEach(element => {
            if (/^\d+\./.test(element.textContent.trim())) {
                totalCount++;
            }
        });

        panel.innerHTML = `
            <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px; color: #374151;">
                📊 Progress Tracker
            </div>
            <div style="font-size: 13px; color: #6b7280; margin-bottom: 4px;">
                Completed: <strong style="color: #10b981;">${completedCount}</strong>
            </div>
            <div style="font-size: 13px; color: #6b7280; margin-bottom: 8px;">
                Total: <strong>${totalCount}</strong>
            </div>
            <div style="width: 100%; height: 8px; background: #e5e7eb; border-radius: 4px; overflow: hidden;">
                <div style="width: ${totalCount > 0 ? (completedCount / totalCount * 100) : 0}%; height: 100%; background: #10b981; transition: width 0.3s;"></div>
            </div>
            <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb;">
                <button id="export-data-btn" style="width: 100%; padding: 6px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 500; margin-bottom: 4px;">
                    Export Data
                </button>
                <button id="import-data-btn" style="width: 100%; padding: 6px; background: #8b5cf6; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 500; margin-bottom: 4px;">
                    Import Data
                </button>
                <button id="clear-data-btn" style="width: 100%; padding: 6px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 500;">
                    Clear All
                </button>
            </div>
        `;

        document.body.appendChild(panel);

        // Add event listeners for buttons
        document.getElementById('export-data-btn').addEventListener('click', () => {
            const data = getCompletionData();
            const dataStr = JSON.stringify(data, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'leetcode-tracker-data.json';
            a.click();
            URL.revokeObjectURL(url);
        });

        document.getElementById('import-data-btn').addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'application/json';
            input.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        try {
                            const data = JSON.parse(event.target.result);
                            saveCompletionData(data);
                            alert('Data imported successfully!');
                            location.reload();
                        } catch (error) {
                            alert('Error importing data: Invalid JSON format');
                        }
                    };
                    reader.readAsText(file);
                }
            };
            input.click();
        });

        document.getElementById('clear-data-btn').addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all completion data?')) {
                localStorage.removeItem(STORAGE_KEY);
                location.reload();
            }
        });
    }

    // Initialize the tracker
    function init() {
        processAllProblems();
        createStatsPanel();

        // Watch for dynamic content changes
        const observer = new MutationObserver((mutations) => {
            let shouldUpdate = false;
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        const problemElements = node.querySelectorAll ? node.querySelectorAll('div.ellipsis.line-clamp-1') : [];
                        if (problemElements.length > 0 || (node.classList && node.classList.contains('ellipsis'))) {
                            shouldUpdate = true;
                        }
                    }
                });
            });

            if (shouldUpdate) {
                setTimeout(() => {
                    processAllProblems();
                    createStatsPanel();
                }, 500);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    // Wait for page to load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        setTimeout(init, 1000);
    }
})();
