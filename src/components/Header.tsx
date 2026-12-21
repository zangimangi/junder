import { DownloadIcon, FlameIcon, SlidersIcon, UserIcon } from "./icons";
import "./Header.css";

export const APP_VERSION = "v3.0.4";

type HeaderProps = {
  showInstall: boolean;
  onInstall: () => void;
  onFilter?: () => void;
  filterActive?: boolean;
};

export const Header = ({ showInstall, onInstall, onFilter, filterActive }: HeaderProps): React.JSX.Element => {
  return (
    <header className="header">
      <div className="header-side header-left">
        {onFilter ? (
          <button
            type="button"
            className={`header-icon-button${filterActive ? " is-active" : ""}`}
            onClick={onFilter}
            aria-label="絞り込み"
          >
            <SlidersIcon size={24} />
          </button>
        ) : (
          <span className="header-icon-ghost" aria-hidden="true">
            <UserIcon size={25} />
          </span>
        )}
      </div>
      <div className="brand-block">
        <FlameIcon size={30} />
        <h1 className="logo">junder</h1>
        <span className="app-version">{APP_VERSION}</span>
      </div>
      <div className="header-side header-right">
        {showInstall && (
          <button type="button" className="install-button" onClick={onInstall}>
            <DownloadIcon size={17} />
            <span>追加</span>
          </button>
        )}
      </div>
    </header>
  );
};
