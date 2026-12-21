import { useEffect, useState } from "react";

import type { MyProfile, Profile } from "../types/profile";
import { APP_VERSION } from "./Header";
import "./ProfileScreen.css";

type ProfileScreenProps = {
  myProfile: MyProfile;
  tagPool: string[];
  onSave: (profile: MyProfile) => void;
  onResetSwipes: () => void;
  customProfiles: Profile[];
  onDeleteCustom: (profile: Profile) => void;
};

export function ProfileScreen({
  myProfile,
  tagPool,
  onSave,
  onResetSwipes,
  customProfiles,
  onDeleteCustom,
}: ProfileScreenProps): React.JSX.Element {
  const [name, setName] = useState(myProfile.name);
  const [age, setAge] = useState(String(myProfile.age));
  const [bio, setBio] = useState(myProfile.bio);
  const [tags, setTags] = useState<string[]>(myProfile.tags);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(myProfile.name);
    setAge(String(myProfile.age));
    setBio(myProfile.bio);
    setTags(myProfile.tags);
  }, [myProfile]);

  const toggleTag = (tag: string): void => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
    setSaved(false);
  };

  const handleSave = (): void => {
    const parsedAge = Number.parseInt(age, 10);
    onSave({
      name: name.trim() || myProfile.name,
      age: Number.isFinite(parsedAge) ? Math.min(Math.max(parsedAge, 18), 99) : myProfile.age,
      bio: bio.trim(),
      tags,
    });
    setSaved(true);
  };

  const initial = (name.trim() || myProfile.name).slice(0, 1);

  return (
    <div className="profile-screen">
      <div className="profile-avatar" aria-hidden="true">
        {initial}
      </div>
      <p className="profile-display-name">
        {name.trim() || myProfile.name}, {age || myProfile.age}
      </p>

      <label className="profile-field">
        <span className="profile-label">名前</span>
        <input
          type="text"
          value={name}
          maxLength={20}
          onChange={(event) => {
            setName(event.target.value);
            setSaved(false);
          }}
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
          onChange={(event) => {
            setAge(event.target.value);
            setSaved(false);
          }}
        />
      </label>

      <label className="profile-field">
        <span className="profile-label">自己紹介</span>
        <textarea
          value={bio}
          rows={4}
          maxLength={200}
          onChange={(event) => {
            setBio(event.target.value);
            setSaved(false);
          }}
        />
      </label>

      <div className="profile-field">
        <span className="profile-label">趣味タグ</span>
        <div className="filter-chips">
          {tagPool.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`filter-chip${tags.includes(tag) ? " is-selected" : ""}`}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <button type="button" className="profile-save" onClick={handleSave}>
        {saved ? "保存しました" : "保存する"}
      </button>

      {customProfiles.length > 0 && (
        <div className="profile-custom">
          <span className="profile-label">追加したユーザー</span>
          <ul className="custom-list">
            {customProfiles.map((profile) => (
              <li key={profile.id} className="custom-row">
                <img src={profile.image} alt="" className="custom-thumb" />
                <span className="custom-name">
                  {profile.name}, {profile.age}
                </span>
                <button
                  type="button"
                  className="custom-delete"
                  onClick={() => onDeleteCustom(profile)}
                  aria-label={`${profile.name}を削除`}
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="profile-data">
        <button type="button" className="profile-reset" onClick={onResetSwipes}>
          スワイプ履歴をリセット
        </button>
        <p className="profile-version">Junder {APP_VERSION}</p>
      </div>
    </div>
  );
}
