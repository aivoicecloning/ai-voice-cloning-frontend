import type { NewApiKey } from "@/lib/models";

export type KeyDraft = {
  name: string;
  canCreate: boolean;
  canReadLibrary: boolean;
  canManage: boolean;
  tokenLimit: string;
  webhookUrl: string;
};

export function keyRequest(draft: KeyDraft): NewApiKey {
  return {
    name: draft.name.trim(),
    canCreate: draft.canCreate,
    canReadLibrary: draft.canReadLibrary || draft.canManage,
    canManage: draft.canManage,
    tokenLimit: draft.canCreate && draft.tokenLimit ? Number(draft.tokenLimit) : null,
    webhookUrl: draft.canCreate && draft.webhookUrl.trim() ? draft.webhookUrl.trim() : null,
  };
}
