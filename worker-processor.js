const { parentPort, workerData } = require('worker_threads');

const PROVIDER_MAP = {
    'Telkomsel': ['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853'],
    'Indosat': ['0814', '0815', '0816', '0855', '0856', '0857', '0858'],
    'XL / Axis': ['0817', '0818', '0819', '0859', '0877', '0878', '0831', '0832', '0838'],
    'Three': ['0895', '0896', '0897', '0898', '0899'],
    'Smartfren': ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889']
};

const { rawInput, targetLength, options } = workerData;
const len = parseInt(targetLength);
const seen = options.removeDuplicates ? new Set() : null;

const grouped = {};
Object.keys(PROVIDER_MAP).forEach(p => grouped[p] = []);
grouped['Lainnya'] = [];
let validOnly = [];

// Proses scanning angka menggunakan regex (hemat RAM)
const regex = /\d+/g;
let match;

while ((match = regex.exec(rawInput)) !== null) {
    let n = match[0];
    if (n.startsWith('62')) n = '0' + n.slice(2);
    else if (n.startsWith('8')) n = '0' + n;

    if (n.length === len) {
        if (seen) {
            if (seen.has(n)) continue;
            seen.add(n);
        }
        validOnly.push(n);
        const prefix = n.substring(0, 4);
        let found = false;
        for (const [p, prefixes] of Object.entries(PROVIDER_MAP)) {
            if (prefixes.includes(prefix)) {
                grouped[p].push(n);
                found = true;
                break;
            }
        }
        if (!found) grouped['Lainnya'].push(n);
    }
}

if (options.sort) {
    Object.keys(grouped).forEach(k => grouped[k].sort());
}

parentPort.postMessage({ grouped, validOnly: validOnly.join('\n') });