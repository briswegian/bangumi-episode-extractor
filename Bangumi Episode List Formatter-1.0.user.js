// ==UserScript==
// @name         Bangumi Episode List Formatter
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Extracts episode metadata (number, title, runtime, air date) from series detail tables and copies it to the clipboard in a pipe-delimited format compatible with Bangumi. Features relative date parsing and automatic title cleaning.
// @author       jia11-501ng
// @match        *://192.168.1.101:8989/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const getFormattedDate = (date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    const getNextDayOfWeek = (dayName) => {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const now = new Date();
        const targetDay = days.indexOf(dayName);
        if (targetDay === -1) return null;

        let diff = targetDay - now.getDay();
        if (diff <= 0) diff += 7;

        const result = new Date(now);
        result.setDate(now.getDate() + diff);
        return result;
    };

    const copyToClipboard = (text) => {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        } else {
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-999999px";
            textArea.style.top = "-999999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            return new Promise((res, rej) => {
                document.execCommand('copy') ? res() : rej();
                textArea.remove();
            });
        }
    };

    const addButtons = () => {
        const selector = "div[class^='SeriesDetails-innerContentBody'] table[class^='Table-table']:not(.extractor-processed)";
        const tables = document.querySelectorAll(selector);

        tables.forEach(table => {
            table.classList.add('extractor-processed');

            const btn = document.createElement('button');
            btn.innerText = 'Extract Episode List for Bangumi';
            btn.style.margin = '10px 0';
            btn.style.padding = '5px 10px';
            btn.style.backgroundColor = '#3c8dbc';
            btn.style.color = 'white';
            btn.style.border = 'none';
            btn.style.borderRadius = '3px';
            btn.style.cursor = 'pointer';
            btn.style.display = 'block';

            btn.onclick = () => {
                const headers = Array.from(table.querySelectorAll('th'));
                const getIndex = (label) => headers.findIndex(th => th.textContent.trim() === label);

                const idxNum = getIndex('#');
                const idxRuntime = getIndex('Runtime');
                const idxDate = getIndex('Air Date');
                const idxTitle = getIndex('Title');

                if (idxNum === -1) return;

                let rowsData = Array.from(table.querySelectorAll('tbody tr')).map(tr => {
                    const cells = tr.querySelectorAll('td');
                    const titleCell = cells[idxTitle];

                    let cleanTitle = '';
                    if (titleCell) {
                        const clone = titleCell.cloneNode(true);
                        const finaleBadges = clone.querySelectorAll("span[class*='FinaleType']");
                        finaleBadges.forEach(badge => badge.remove());
                        cleanTitle = clone.textContent.trim();
                    }

                    return {
                        num: parseInt(cells[idxNum]?.textContent.trim()) || 0,
                        title: cleanTitle,
                        runtime: cells[idxRuntime]?.textContent.trim() || '',
                        rawDate: cells[idxDate]?.textContent.trim() || ''
                    };
                });

                rowsData.sort((a, b) => a.num - b.num);

                const parseRelativeDate = (index, data) => {
                    const current = data[index].rawDate;
                    const now = new Date();

                    if (/^\d{1,2}:\d{2}$/.test(current) || current.toLowerCase() === 'today') {
                        return getFormattedDate(now);
                    }

                    if (current.toLowerCase() === 'tomorrow') {
                        const tomorrow = new Date(now);
                        tomorrow.setDate(now.getDate() + 1);
                        return getFormattedDate(tomorrow);
                    }

                    if (current.toLowerCase() === 'yesterday') {
                        const yesterday = new Date(now);
                        yesterday.setDate(now.getDate() - 1);
                        return getFormattedDate(yesterday);
                    }

                    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                    const foundDay = days.find(d => current.includes(d));
                    if (foundDay) {
                        const nextDate = getNextDayOfWeek(foundDay);
                        return nextDate ? getFormattedDate(nextDate) : current;
                    }

                    if (/^\d{2}\/\d{2}\/\d{4}$/.test(current)) {
                        const [d, m, y] = current.split('/');
                        return `${y}-${m}-${d}`;
                    }

                    return current;
                };

                const output = rowsData.map((row, i) => {
                    const formattedDate = parseRelativeDate(i, rowsData);
                    return `${row.num}|${row.title}||${row.runtime}|${formattedDate}`;
                }).join('\n');

                copyToClipboard(output).then(() => {
                    const originalText = btn.innerText;
                    btn.innerText = 'Copied!';
                    btn.style.backgroundColor = '#28a745';
                    setTimeout(() => {
                        btn.innerText = originalText;
                        btn.style.backgroundColor = '#3c8dbc';
                    }, 2000);
                }).catch(err => {
                    console.error('Copy failed:', err);
                    btn.innerText = 'Error Copying';
                    btn.style.backgroundColor = '#dc3545';
                });

                console.log(output);
            };

            table.parentNode.insertBefore(btn, table);
        });
    };

    const observer = new MutationObserver(() => {
        addButtons();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    // Initial run
    addButtons();
})();