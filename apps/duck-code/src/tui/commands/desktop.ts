import { duckCodeOfficialInstallUrl } from '#/constant/app';
import { openUrl } from '#/utils/open-url';

import type { SlashCommandHost } from './dispatch';

export async function handleDesktopCommand(host: SlashCommandHost): Promise<void> {
  const url = duckCodeOfficialInstallUrl();
  host.showStatus(`${url} — opened in your browser`);
  openUrl(url);
}
