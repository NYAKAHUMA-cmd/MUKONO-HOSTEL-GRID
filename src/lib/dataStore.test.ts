import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { documents } from './dataStore';

const originalBlobStoreId = process.env.BLOB_STORE_ID;
const originalBlobToken = process.env.BLOB_READ_WRITE_TOKEN;

describe('dataStore fallback', () => {
  beforeEach(() => {
    delete process.env.BLOB_STORE_ID;
    delete process.env.BLOB_READ_WRITE_TOKEN;
  });

  afterEach(() => {
    if (originalBlobStoreId === undefined) delete process.env.BLOB_STORE_ID;
    else process.env.BLOB_STORE_ID = originalBlobStoreId;
    if (originalBlobToken === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
    else process.env.BLOB_READ_WRITE_TOKEN = originalBlobToken;
  });

  it('keeps JSON documents available in memory when Blob is not configured', async () => {
    const report = { id: 'fallback-report', resolved: false };

    await documents.reports.write([report]);

    await expect(documents.reports.read()).resolves.toEqual([report]);
  });
});
