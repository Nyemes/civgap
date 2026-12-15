import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canShareFileNatively,
  dispatchWhatsAppWithDocument,
} from './whatsappDispatch.js';

test('canShareFileNatively detects Web Share Level 2 file support safely', () => {
  const dummyFile = new File(['abc'], 'ci.png', { type: 'image/png' });
  const unsupportedNav = {};
  const supportedNav = {
    canShare: () => true,
    share: async () => undefined,
  };

  assert.equal(canShareFileNatively(dummyFile, unsupportedNav), false);
  assert.equal(canShareFileNatively(null, supportedNav), false);
  assert.equal(canShareFileNatively(dummyFile, supportedNav), true);
});

test('dispatchWhatsAppWithDocument opens direct WhatsApp link 584249346642 by default even when native share exists', async () => {
  const dummyFile = new File(['img-bytes'], 'cedula.png', { type: 'image/png' });
  let shareCalled = false;
  let openedUrl = '';

  const nav = {
    canShare: () => true,
    share: async () => {
      shareCalled = true;
    },
  };

  const result = await dispatchWhatsAppWithDocument({
    file: dummyFile,
    text: 'Solicitud CIVG de prueba',
    whatsappUrl: 'https://wa.me/584249346642?text=test',
    openLink: (url) => {
      openedUrl = url;
    },
    nav,
  });

  assert.equal(result.method, 'whatsapp-link');
  assert.equal(shareCalled, false);
  assert.equal(openedUrl, 'https://wa.me/584249346642?text=test');
});

test('dispatchWhatsAppWithDocument shares file + text natively when preferNativeShare is true and supported', async () => {
  const dummyFile = new File(['img-bytes'], 'cedula.png', { type: 'image/png' });
  let sharedPayload = null;
  let linkOpened = false;

  const nav = {
    canShare: () => true,
    share: async (data) => {
      sharedPayload = data ?? null;
    },
  };

  const result = await dispatchWhatsAppWithDocument({
    file: dummyFile,
    text: 'Solicitud CIVG de prueba',
    whatsappUrl: 'https://wa.me/584249346642?text=test',
    openLink: () => {
      linkOpened = true;
    },
    preferNativeShare: true,
    nav,
  });

  assert.equal(result.method, 'native-share');
  assert.equal(result.aborted, false);
  assert.equal(linkOpened, false);
  assert.ok(sharedPayload);
  assert.equal(sharedPayload.text, 'Solicitud CIVG de prueba');
  assert.equal(sharedPayload.files?.length, 1);
});

test('dispatchWhatsAppWithDocument copies PNG to clipboard and opens WhatsApp link when native share is unavailable', async () => {
  const dummyFile = new File(['png-bytes'], 'pasaporte.png', { type: 'image/png' });
  let openedUrl = '';
  let clipboardCalls = 0;

  const originalClipboardItem = globalThis.ClipboardItem;
  globalThis.ClipboardItem = class MockClipboardItem {
    constructor(items) {
      this.items = items;
    }
  };

  try {
    const nav = {
      clipboard: {
        write: async () => {
          clipboardCalls += 1;
        },
      },
    };

    const result = await dispatchWhatsAppWithDocument({
      file: dummyFile,
      pngBlob: dummyFile,
      text: 'Solicitud CIVG',
      whatsappUrl: 'https://wa.me/584249346642?text=Solicitud',
      openLink: (url) => {
        openedUrl = url;
      },
      nav,
    });

    assert.equal(result.method, 'whatsapp-link');
    assert.equal(result.imageCopied, true);
    assert.equal(result.aborted, false);
    assert.equal(clipboardCalls, 1);
    assert.equal(openedUrl, 'https://wa.me/584249346642?text=Solicitud');
  } finally {
    if (originalClipboardItem === undefined) {
      delete globalThis.ClipboardItem;
    } else {
      globalThis.ClipboardItem = originalClipboardItem;
    }
  }
});
