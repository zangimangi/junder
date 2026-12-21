import { DownloadIcon, FlameIcon, UserIcon } from "./icons";
import "./Header.css";

export const APP_VERSION = "v2.0.0";

type HeaderProps = {
  showInstall: boolean;
  onInstall: () => void;
};

export const Header = ({ showInstall, onInstall }: HeaderProps): React.JSX.Element => {
  return (
    <header className="header">
      <div className="header-side header-left" aria-hidden="true">
        <span className="header-icon-ghost">
          <UserIcon size={25} />
        </span>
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
