import { useRef, useState } from "react";

import type { Profile } from "../types/profile";
import "./AddUserSheet.css";

type AddUserSheetProps = {
  open: boolean;
  onAdd: (profile: Profile) => void;
  onClose: () => void;
};

const MAX_IMAGE_SIDE = 800;

const DEFAULT_REPLIES = [
  "マッチありがとう！よろしくね",
  "はじめまして！話せて嬉しい",
  "今度ゆっくり話そう",
];

function resizeToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      const height = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("canvas unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image load failed"));
    };
    img.src = url;
  });
}

export function AddUserSheet({ open, onAdd, onClose }: AddUserSheetProps): React.JSX.Element | null {
  const [image, setImage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) {
    return null;
  }

  const reset = (): void => {
    setImage(null);
    setName("");
    setAge("");
    setBio("");
    setError("");
  };

  const handleFile = async (file: File | undefined): Promise<void> => {
    if (!file) {
      return;
    }
    try {
      const dataUrl = await resizeToDataUrl(file);
      setImage(dataUrl);
      setError("");
    } catch {
      setError("画像を読み込めませんでした。別の画像で試してください");
    }
  };

  const canAdd = image !== null && name.trim().length > 0;

  const handleAdd = (): void => {
    if (!canAdd || image === null) {
      return;
    }
    const parsedAge = Number.parseInt(age, 10);
    onAdd({
      id: Date.now(),
      name: name.trim(),
      age: Number.isFinite(parsedAge) ? Math.min(Math.max(parsedAge, 18), 99) : 23,
      bio: bio.trim(),
      image,
      matchRate: 0.7,
      distanceKm: 3,
      tags: [],
      replies: DEFAULT_REPLIES,
    });
    reset();
    onClose();
  };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div
        className="sheet add-user-sheet"
        role="dialog"
        aria-label="ユーザーを追加"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" />
        <h2 className="sheet-title">ユーザーを追加</h2>

        <button
          type="button"
          className="add-user-photo"
          onClick={() => fileRef.current?.click()}
          aria-label="画像を選ぶ"
        >
          {image ? (
            <img src={image} alt="" className="add-user-photo-img" />
          ) : (
            <span className="add-user-photo-label">画像を選ぶ</span>
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="add-user-file"
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        <label className="profile-field">
          <span className="profile-label">名前</span>
          <input
            type="text"
            value={name}
            maxLength={20}
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label className="profile-field">
          <span className="profile-label">年齢</span>
          <input
            type="number"
            inputMode="numeric"
            min={18}
            max={99}
            value={age}
            onChange={(event) => setAge(event.target.value)}
          />
        </label>

        <label className="profile-field">
          <span className="profile-label">一言</span>
          <input
            type="text"
            value={bio}
            maxLength={80}
            onChange={(event) => setBio(event.target.value)}
          />
        </label>

        {error && <p className="add-user-error">{error}</p>}

        <p className="add-user-note">
          画像と情報はこの端末の中だけに保存され、外部に送信されることはありません。
        </p>

        <button
          type="button"
          className="sheet-done"
          onClick={handleAdd}
          disabled={!canAdd}
        >
          追加する
        </button>
        <button
          type="button"
          className="add-user-cancel"
          onClick={() => {
            reset();
            onClose();
          }}
        >
          キャンセル
        </button>
      </div>
    </div>
  );
}
