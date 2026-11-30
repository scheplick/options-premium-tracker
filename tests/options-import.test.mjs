import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

for (const company of ['micron', 'backblaze']) {
  test(company + ' options importer preserves known zeros and rejects incomplete rows', async () => {
    const html = await readFile(new URL('../' + company + '_options_standalone.html', import.meta.url), 'utf8');
    const start = html.indexOf('function parseCsv(');
    const end = html.indexOf("\n$('.expirySelect').addEventListener", start);
    assert.ok(start >= 0 && end > start);
    const parseCsv = runInNewContext(html.slice(start, end) + ';parseCsv');
    const valid = 'expiration,strike,call_oi,put_oi\n2028-02-29,20,0,1\n2028-02-29,10,2,0\n2028-02-29,30,1,2';
    const rows = parseCsv(valid)['2028-02-29'];
    assert.deepEqual(Array.from(rows[0]), [10, 2, 0]);
    assert.deepEqual(Array.from(rows[1]), [20, 0, 1]);
    for (const invalid of [
      valid.replaceAll('2028-02-29', '2027-02-29'),
      valid.replace('20,0,1', '20,,1'),
      valid.replace('20,0,1', '20,0.5,1'),
      valid.replace('30,1,2', '20,1,2')
    ]) assert.throws(() => parseCsv(invalid));
  });
}
