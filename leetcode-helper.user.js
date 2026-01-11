// ==UserScript==
// @name         LeetCode Helper
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Collect LeetCode problem IDs and perform actions
// @author       You
// @match        https://leetcode.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // Create button container
    const buttonContainer = document.createElement('div');
    buttonContainer.id = 'leetcode-helper-container';
    buttonContainer.style.cssText = `
        position: fixed;
        top: 60px;
        right: 20px;
        z-index: 10000;
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: white;
        padding: 15px;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        border: 1px solid #e0e0e0;
    `;

    // Create Collect button
    const collectBtn = document.createElement('button');
    collectBtn.textContent = 'Collect IDs';
    collectBtn.style.cssText = `
        padding: 8px 16px;
        background-color: #FFA116;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
        font-size: 14px;
        transition: background-color 0.2s;
    `;
    collectBtn.onmouseover = () => collectBtn.style.backgroundColor = '#FF8C00';
    collectBtn.onmouseout = () => collectBtn.style.backgroundColor = '#FFA116';

    // Create results display
    const resultsDiv = document.createElement('div');
    resultsDiv.id = 'leetcode-helper-results';
    resultsDiv.style.cssText = `
        max-width: 300px;
        max-height: 400px;
        overflow-y: auto;
        font-size: 13px;
        color: #333;
        display: none;
    `;

    // Function to collect problem IDs
    function collectProblemIds() {
        const problemIds = new Set();

        // Find all divs with class "ellipsis line-clamp-1" which contain problem titles
        const problemDivs = document.querySelectorAll('div.ellipsis.line-clamp-1');

        problemDivs.forEach(div => {
            const text = div.textContent.trim();

            // Match pattern like "85. Maximal Rectangle" to extract the number
            const match = text.match(/^(\d+)\./);
            if (match) {
                const problemId = match[1];
                problemIds.add(problemId);
            }
        });

        return Array.from(problemIds).map(Number).sort((a, b) => a - b);
    }

    // Collect button click handler
    collectBtn.addEventListener('click', () => {
        const ids = collectProblemIds();

        if (ids.length === 0) {
            resultsDiv.style.display = 'block';
            resultsDiv.innerHTML = '<div style="color: #ff4444;">No problem IDs found on this page.</div>';
            return;
        }

        // Display results
        resultsDiv.style.display = 'block';
        resultsDiv.innerHTML = `
            <div style="margin-bottom: 10px; font-weight: bold;">
                Found ${ids.length} problems:
            </div>
            <div style="background: #f5f5f5; padding: 10px; border-radius: 4px; margin-bottom: 10px;">
                ${ids.join(', ')}
            </div>
            <button id="copy-ids-btn" style="
                padding: 6px 12px;
                background-color: #4CAF50;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
                width: 100%;
                margin-bottom: 8px;
            ">Copy to Clipboard</button>
            <button id="download-json-btn" style="
                padding: 6px 12px;
                background-color: #2196F3;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
                width: 100%;
            ">Download JSON</button>
        `;

        // Add copy functionality
        const copyBtn = document.getElementById('copy-ids-btn');
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(ids.join(', ')).then(() => {
                copyBtn.textContent = '✓ Copied!';
                copyBtn.style.backgroundColor = '#45a049';
                setTimeout(() => {
                    copyBtn.textContent = 'Copy to Clipboard';
                    copyBtn.style.backgroundColor = '#4CAF50';
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy:', err);
                copyBtn.textContent = 'Failed to copy';
                copyBtn.style.backgroundColor = '#f44336';
            });
        });

        // Add download JSON functionality
        const downloadBtn = document.getElementById('download-json-btn');
        downloadBtn.addEventListener('click', () => {
            const data = {
                timestamp: new Date().toISOString(),
                url: window.location.href,
                count: ids.length,
                problemIds: ids
            };

            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `leetcode-problems-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            downloadBtn.textContent = '✓ Downloaded!';
            downloadBtn.style.backgroundColor = '#1976D2';
            setTimeout(() => {
                downloadBtn.textContent = 'Download JSON';
                downloadBtn.style.backgroundColor = '#2196F3';
            }, 2000);
        });

        // Log to console as well
        console.log('Collected Problem IDs:', ids);
        console.log('Count:', ids.length);
    });

    // Add elements to container
    buttonContainer.appendChild(collectBtn);
    buttonContainer.appendChild(resultsDiv);

    // Add container to page (wait for page to load)
    function addToPage() {
        if (document.body) {
            document.body.appendChild(buttonContainer);
        } else {
            setTimeout(addToPage, 100);
        }
    }

    // Initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addToPage);
    } else {
        addToPage();
    }
})();
