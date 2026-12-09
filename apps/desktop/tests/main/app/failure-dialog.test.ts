import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setFailureToastSender, showFailureDialog, showFailureFeedback } from '../../../src/main/app/failure-dialog';

const mocks = vi.hoisted(() => ({
  showMessageBox: vi.fn(),
  writeText: vi.fn(),
  warn: vi.fn(),
}));

vi.mock('electron', () => ({
  clipboard: { writeText: mocks.writeText },
  dialog: { showMessageBox: mocks.showMessageBox },
}));

vi.mock('../../../src/main/diagnostics/log', () => ({
  log: { warn: mocks.warn },
}));

const copy = { title: "Couldn't open link", detail: "Couldn't open your browser. Copy the link and open it manually", ok: 'OK', copyLink: 'Copy link' };
const url = 'https://example.com/docs?token=secret';

describe('showFailureDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setFailureToastSender(() => false);
  });

  it('shows the failure dialog', async () => {
    mocks.showMessageBox.mockResolvedValue({ response: 0, checkboxChecked: false });
    showFailureDialog(copy);
    expect(mocks.showMessageBox).toHaveBeenCalledWith({
      type: 'warning',
      title: copy.title,
      message: copy.title,
      detail: copy.detail,
      buttons: [copy.ok],
      defaultId: 0,
      noLink: true,
    });
    await Promise.resolve();
    expect(mocks.warn).not.toHaveBeenCalled();
  });

  it('offers a copy-link button and copies the exact URL', async () => {
    mocks.showMessageBox.mockResolvedValue({ response: 1, checkboxChecked: false });
    showFailureDialog(copy, url);
    expect(mocks.showMessageBox).toHaveBeenCalledWith({
      type: 'warning',
      title: copy.title,
      message: copy.title,
      detail: copy.detail,
      buttons: [copy.ok, copy.copyLink],
      defaultId: 0,
      noLink: true,
    });
    await Promise.resolve();
    expect(mocks.writeText).toHaveBeenCalledWith(url);
  });

  it('handles dialog rejection without an unhandled rejection', async () => {
    const failure = new Error('dialog unavailable');
    mocks.showMessageBox.mockRejectedValue(failure);
    const unhandled = vi.fn();
    const onUnhandled = (reason: unknown): void => {
      unhandled(reason);
    };
    process.on('unhandledRejection', onUnhandled);
    try {
      showFailureDialog(copy);
      await new Promise<void>((resolve) => setImmediate(resolve));
      expect(unhandled).not.toHaveBeenCalled();
      expect(mocks.warn).toHaveBeenCalledWith(`[kimi-desktop] failure dialog failed: ${String(failure)}`);
    } finally {
      process.removeListener('unhandledRejection', onUnhandled);
    }
  });
});

describe('showFailureFeedback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setFailureToastSender(() => false);
    mocks.showMessageBox.mockResolvedValue({ response: 0, checkboxChecked: false });
  });

  it('uses the renderer toast without opening a native dialog', () => {
    const send = vi.fn(() => true);
    setFailureToastSender(send);
    showFailureFeedback('external-link', copy, url);
    expect(send).toHaveBeenCalledWith('external-link', url);
    expect(mocks.showMessageBox).not.toHaveBeenCalled();
  });

  it('falls back to the native dialog when the renderer is unavailable', () => {
    setFailureToastSender(() => false);
    showFailureFeedback('external-link', copy);
    expect(mocks.showMessageBox).toHaveBeenCalledOnce();
  });

  it('falls back to the native dialog when toast delivery throws', () => {
    const failure = new Error('renderer gone');
    setFailureToastSender(() => {
      throw failure;
    });
    showFailureFeedback('external-link', copy);
    expect(mocks.warn).toHaveBeenCalledWith(`[kimi-desktop] failure toast failed: ${String(failure)}`);
    expect(mocks.showMessageBox).toHaveBeenCalledOnce();
  });
});
