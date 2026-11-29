import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const match = html.match(/function parseOrders\(bytes,opts,decompress,report\)\{([\s\S]*?)\n\}\n\/\*PARSER_END\*\//);
if (!match) throw new Error('Could not locate the browser market parser in index.html.');

const parseOrders = new Function(`return (${match[0].replace(/\n\/\*PARSER_END\*\/$/, '')})`)();
const csv = `is_buy_order,price,type_id,volume_remain,region_id,http_last_modified
false,100,34,10,10000002,2026-11-29T00:00:00Z
false,100,34,20,10000002,2026-11-29T00:00:00Z
false,101,34,50,10000002,2026-11-29T00:00:00Z
true,90,34,10,10000002,2026-11-29T00:00:00Z
true,90,34,20,10000002,2026-11-29T00:00:00Z
true,89,34,5,10000002,2026-11-29T00:00:00Z
`;
const bytes = new TextEncoder().encode(csv);
const result = parseOrders(bytes, {regions: [10000002], types: null}, value => value, null);
const actual = JSON.stringify(result.books[10000002][34]);
const expected = JSON.stringify([[[100, 30], [101, 50]], [[90, 30], [89, 5]]]);
if (actual !== expected) throw new Error(`Market depth aggregation failed. Expected ${expected}, got ${actual}`);
console.log('Market depth aggregation test passed.');
