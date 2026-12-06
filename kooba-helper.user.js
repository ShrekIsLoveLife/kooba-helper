// ==UserScript==
// @name         kooba-helper
// @namespace    kooba-helper@goobergoblin
// @description  For a better kooba<=>abook experience. Adds search links, Copy title, NZBLNK and NZBDonkey text to the search string in release posts you have thanked.
// @author       Shrek, rhymesagainsthumanity, goobergoblin, nomadx, pushr (original creator)
// @version      2026.12.06.1
// @license      MIT
// @updateURL    https://raw.githubusercontent.com/Nomadcxx/kooba-helper/master/kooba-helper.meta.js
// @downloadURL  https://raw.githubusercontent.com/Nomadcxx/kooba-helper/master/kooba-helper.user.js
// @supportURL   https://abook.link/d/43249
// @match        https://abook.link/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // NZBKing gets the search string in quotes, as before.
    const INDEXERS = [
        ['NZBIndex', (q) => 'https://nzbindex.com/search?q=' + encodeURIComponent(q)],
        ['Binsearch', (q) => 'https://www.binsearch.info/search?q=' + encodeURIComponent(q)],
        ['NZBKing', (q) => 'https://nzbking.com/search/?q=' + encodeURIComponent('"' + q + '"')],
    ];

    // Older posts put the site name in front of the subject: "abook.link - x7Gq...", "abook.ws ~ HLGLZ-2DD2S (2000)".
    function cleanSearch(code) {
        return code
            .replace(/(?:abook|kooba)\.*(?:to|link|ws)*\s*(?:-|\||~)*\s*/gi, '')
            .replace(/['"]+/g, '')
            .replace(/\\&+/g, ' ')
            .trim();
    }

    // The text just before a code block names it: "Search:", "Code:" or "Password:".
    function labelOf(pre) {
        for (let node = pre.previousSibling, steps = 0; node && steps < 3; node = node.previousSibling, steps++) {
            const text = node.textContent.trim();
            if (text) return text.toLowerCase();
        }
        return '';
    }

    function readGate(body) {
        let searchPre = null;
        let password = '';
        for (const code of body.querySelectorAll('pre > code')) {
            const text = code.textContent.trim();
            if (labelOf(code.parentElement).includes('password') || text.toLowerCase().includes('password')) {
                password = password || text;
            } else if (!searchPre && text && !text.includes('\n')) {
                searchPre = code.parentElement;
            }
        }
        if (!password) {
            // PostBot-era posts write "Password: Spatterlight" as plain text.
            for (const p of body.querySelectorAll('p')) {
                const match = p.textContent.trim().match(/^password\s*:\s*(\S.*)$/i);
                if (match) {
                    password = match[1].trim();
                    break;
                }
            }
        }
        return searchPre && { searchPre, search: cleanSearch(searchPre.textContent), password };
    }

    function discussionTitle() {
        const discussion = window.flarum?.core?.app?.current?.get?.('discussion');
        const title = discussion && typeof discussion.title === 'function' ? discussion.title() : document.title.replace(/\s+-\s+abook\.link$/i, '');
        return title.replace(/\[spot\]/gi, '').trim();
    }

    function el(tag, attrs, ...children) {
        const node = document.createElement(tag);
        Object.assign(node, attrs);
        node.append(...children);
        return node;
    }

    function copyButton(label, text) {
        const button = el('button', { type: 'button', className: 'abook-btn ghost sm', textContent: label, title: 'Copy "' + text + '"' });
        button.addEventListener('click', () => {
            navigator.clipboard.writeText(text).then(() => {
                button.textContent = 'Copied';
                setTimeout(() => { button.textContent = label; }, 1500);
            });
        });
        return button;
    }

    // NZBLNK handlers decode with decodeURIComponent, so spaces must be %20, not +.
    function nzblnk(title, search, password) {
        const params = { t: title, h: search };
        if (password) params.p = password;
        return 'nzblnk:?' + Object.entries(params).map(([key, value]) => key + '=' + encodeURIComponent(value)).join('&');
    }

    function addHelper(body) {
        body.dataset.kooba = '1';
        const gate = readGate(body);
        if (!gate) return;
        const title = discussionTitle();
        const links = INDEXERS.map(([name, url]) => el('a', { href: url(gate.search), target: '_blank', rel: 'noreferrer noopener', textContent: name }));
        links.push(el('a', { href: nzblnk(title, gate.search, gate.password), textContent: 'NZBLNK',
            title: 'Opens NZBDonkey or nzb-monkey-go if you have one installed' }));

        const donkeyText = el('div', { className: 'kooba-donkey-text', title: 'Click to select, then right click and choose Get NZB file' },
            el('div', { textContent: title }),
            el('div', { textContent: 'Header: ' + gate.search }),
            el('div', { textContent: 'Password: ' + gate.password }));
        donkeyText.addEventListener('click', () => window.getSelection().selectAllChildren(donkeyText));
        donkeyText.addEventListener('contextmenu', () => window.getSelection().selectAllChildren(donkeyText));

        const helper = el('div', { className: 'kooba-helper' },
            el('div', { className: 'kooba-row' }, el('span', { className: 'kooba-label', textContent: 'Find:' }), ...links, copyButton('Copy title', title)),
            el('div', { className: 'kooba-donkey' },
                el('div', { className: 'kooba-label' }, 'NZBDonkey text ',
                    el('a', { href: 'https://tensai75.github.io/NZBDonkey/', target: '_blank', rel: 'noreferrer noopener', textContent: '?',
                        title: 'With the NZBDonkey extension, right click this text and choose Get NZB file' })),
                donkeyText));
        // Keep the forum's own Copy string button under its code block.
        const copyString = gate.searchPre.nextElementSibling;
        (copyString && copyString.classList.contains('abook-copy-btn') ? copyString : gate.searchPre).after(helper);
    }

    function scan() {
        document.querySelectorAll('.abook-gate-open .abook-gate-body:not([data-kooba])').forEach(addHelper);
    }

    document.head.append(el('style', { textContent: `
        .kooba-helper { margin: var(--space-2, 8px) 0 var(--space-4, 16px); font-size: var(--text-sm, 0.875rem); }
        .kooba-row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; }
        .kooba-label { color: var(--color-ink-2, inherit); font-weight: 600; }
        .kooba-donkey { margin-top: var(--space-3, 12px); padding: var(--space-2, 8px) var(--space-3, 12px);
            border: 1px dashed var(--color-rule, currentColor); border-radius: var(--radius-sm, 4px); }
        .kooba-donkey-text { font-family: var(--font-mono, monospace); font-size: 0.75rem; color: var(--color-ink-2, inherit);
            cursor: pointer; overflow-wrap: anywhere; }
    ` }));

    // The forum swaps pages without reloading and unlocks a post in place after Say thanks.
    let queued = false;
    new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; scan(); });
    }).observe(document.body, { childList: true, subtree: true });
    scan();
})();
