import assert from 'node:assert/strict';
import test from 'node:test';
import bars from '../charts-app/api/bars.mjs';

test('the chart service checks the administrator grant before accessing Massive', async t => {
  const grant = 'a'.repeat(64);
  const verify = {success: true, data: {authorized:true}};
  const previous = process.env.MASSIVE_API_KEY;
  delete process.env.MASSIVE_API_KEY;
  t.after(() => {if (previous === undefined) delete process.env.MASSIVE_API_KEY;else process.env.MASSIVE_API_KEY=previous});
  const queue=[];
  const calls = t.mock.method(globalThis, 'fetch', async (url, opts) => {
    const next=queue.shift();assert.ok(next, 'unexpected network request');
    if (next.provider) {
      assert.equal(new URL(url).origin,'https://api.massive.com');
      assert.equal(opts.headers.Authorization,'Bearer test-only');
    } else {
      assert.equal(new URL(url).origin,'https://scheplick.com');
      assert.equal(opts.headers['X-Scheplick-Chart-Grant'],grant);
    }
    return Response.json(next.body,{status:next.status||200});
  });
  async function request(headers={},body={symbol:'MU',interval:'D'}) {
    const res={headers:{},setHeader(k,v){this.headers[k]=v},status(s){this.code=s;return this},json(data){this.data=data;return this}};
    await bars({method:'POST',headers,body},res);assert.equal(res.headers['Cache-Control'],'private, no-store');return res;
  }
  assert.equal((await request()).code,401);
  assert.equal(calls.mock.callCount(),0);
  const auth={'x-scheplick-chart-grant':grant};
  queue.push({status:403,body:{success:false}});assert.equal((await request(auth)).code,401);
  queue.push({body:verify});assert.equal((await request(auth)).data.code,'missing_key');
  process.env.MASSIVE_API_KEY='test-only';
  const newer={t:2,o:1,h:2,l:1,c:2,v:10},older={t:1,o:1,h:1,l:1,c:1,v:5};
  queue.push({body:verify},{provider:true,body:{status:'DELAYED',results:[newer,older]}});
  const result=await request(auth);assert.equal(result.code,200);assert.deepEqual(result.data.bars,[older,newer]);
  queue.push({body:verify},{provider:true,status:429,body:{}});assert.equal((await request(auth)).code,429);
  assert.equal(queue.length,0);
});
