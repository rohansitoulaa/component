import { EncryptButton } from "./encrypt-button";

export function UnlockButton({ onUnlock }: { onUnlock: () => void }) {
  return <EncryptButton onClick={onUnlock}>Unlock the vault</EncryptButton>;
}
