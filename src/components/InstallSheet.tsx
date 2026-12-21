import { FlameIcon, PlusHomeIcon, ShareIcon } from "./icons";
import "./InstallSheet.css";

type InstallSheetProps = {
  open: boolean;
  isIOS: boolean;
  onClose: () => void;
};

export function InstallSheet({ open, isIOS, onClose }: InstallSheetProps): React.JSX.Element | null {
  if (!open) {
    return null;
  }

  return (
    <div className="install-overlay" onClick={onClose}>
      <div className="install-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="install-sheet-head">
          <FlameIcon size={30} />
          <h2>Junderをアプリとして追加</h2>
        </div>

        {isIOS ? (
          <ol className="install-steps">
            <li>
              <span className="step-icon">
                <ShareIcon size={20} />
              </span>
              <span>
                Safari下部の<strong>共有ボタン</strong>をタップ
              </span>
            </li>
            <li>
              <span className="step-icon">
                <PlusHomeIcon size={20} />
              </span>
              <span>
                <strong>「ホーム画面に追加」</strong>を選ぶ
              </span>
            </li>
            <li>
              <span className="step-icon step-num">3</span>
              <span>
                右上の<strong>「追加」</strong>をタップで完了
              </span>
            </li>
          </ol>
        ) : (
          <ol className="install-steps">
            <li>
              <span className="step-icon step-num">1</span>
              <span>
                ブラウザの<strong>メニュー</strong>を開く
              </span>
            </li>
            <li>
              <span className="step-icon">
                <PlusHomeIcon size={20} />
              </span>
              <span>
                <strong>「アプリをインストール」</strong>または
                <strong>「ホーム画面に追加」</strong>を選ぶ
              </span>
            </li>
          </ol>
        )}

        <button type="button" className="install-close" onClick={onClose}>
          閉じる
        </button>
      </div>
    </div>
  );
}
