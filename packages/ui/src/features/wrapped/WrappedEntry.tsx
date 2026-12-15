import { DropdownMenu } from "../../complex";
import { Play } from "../../icons";
import { useText } from "../../text";

export interface WrappedEntryProps {
  year: number;
  onOpen: () => void;
}

export function WrappedMenuCard(props: WrappedEntryProps) {
  const { t } = useText();
  return (
    <div class="server-menu-credits-card wrapped-menu-card">
      <div class="server-menu-credits-buy wrapped-menu-row">
        <span class="wrapped-menu-tile" aria-hidden="true">
          {String(props.year).slice(-2)}
        </span>
        <span class="server-menu-credits-buy-label" aria-hidden="true">
          {t("wrapped.entry.menu")}
        </span>
        <DropdownMenu.Item
          class="server-menu-credits-get wrapped-menu-play"
          aria-label={t("wrapped.entry.menuLabel")}
          onSelect={() => props.onOpen()}
        >
          <Play aria-hidden="true" />
          {t("wrapped.entry.menuPlay")}
        </DropdownMenu.Item>
      </div>
    </div>
  );
}
