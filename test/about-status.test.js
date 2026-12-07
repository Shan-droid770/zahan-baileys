import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchAboutFromTextStatus } from '../src/Socket/chats.js';
import { executeWMexQuery } from '../src/Socket/mex.js';
import { QueryIds, XWAPaths } from '../src/Types/Mex.js';

test('about uses the text status query and maps the matching contact', async () => {
    let request;
    const query = async node => {
        request = node;
        return { tag: 'iq', attrs: {}, content: [{ tag: 'result', attrs: {}, content: Buffer.from(JSON.stringify({ data: {
            xwa2_text_status_list: [{ jid: '123@s.whatsapp.net', text: 'hello', last_update_time: '7' }]
        } })) }] };
    };
    const fetchTextStatus = jid => executeWMexQuery({ input: [{ jid }] }, QueryIds.TEXT_STATUS_LIST, XWAPaths.xwa2_text_status_list, query, () => 'id');
    const result = await fetchAboutFromTextStatus('123:2@s.whatsapp.net', fetchTextStatus);
    assert.equal(request.content[0].attrs.query_id, '24072923595647473');
    assert.deepEqual(JSON.parse(request.content[0].content).variables, { input: [{ jid: '123@s.whatsapp.net' }] });
    assert.equal(result.status, 'hello');
    assert.equal(result.jid, '123@s.whatsapp.net');
    assert.equal(result.response[0].last_update_time, '7');
});

test('about accepts empty status but rejects invalid and missing contacts', async () => {
    assert.equal((await fetchAboutFromTextStatus('123@lid', async () => [{ jid: '123@lid', text: null }])).status, null);
    await assert.rejects(fetchAboutFromTextStatus('bad-jid', async () => []), /Invalid user jid/);
    await assert.rejects(fetchAboutFromTextStatus('123@g.us', async () => []), /Invalid user jid/);
    await assert.rejects(fetchAboutFromTextStatus('123@lid', async () => []), /No text status response/);
    await assert.rejects(fetchAboutFromTextStatus('123@lid', async () => { throw new Error('server failed'); }), /server failed/);
});
