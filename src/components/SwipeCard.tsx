import { useEffect, useRef, useState } from "react";

import { useSwipe } from "../hooks/useSwipe";
import type { Profile } from "../types/profile";
import { DotsIcon, PinIcon } from "./icons";
import { ProfileImage } from "./ProfileImage";

import "./SwipeCard.css";

type SwipeDirection = "left" | "right";
export type CardAction = "like" | "nope" | "super";

export type ActionSignal = {
  action: CardAction;
  nonce: number;
};

type SwipeCardProps = {
  profile: Profile;
  onSwipe: (direction: SwipeDirection) => void;
  actionSignal: ActionSignal | null;
  onMenu: (profile: Profile) => void;
};

type FlyState = {
  dir: 1 | -1;
  super: boolean;
};

export function SwipeCard({
  profile,
  onSwipe,
  actionSignal,
  onMenu,
}: SwipeCardProps): React.JSX.Element {
  const { position, isDragging, startDrag, moveDrag, endDrag } = useSwipe();

  const draggingRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchDirectionRef = useRef<"horizontal" | "vertical" | "none">("none");
  const flyingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const seenNonceRef = useRef<number>(actionSignal?.nonce ?? 0);

  const [fly, setFly] = useState<FlyState | null>(null);

  const startFly = (direction: SwipeDirection, isSuper: boolean): void => {
    if (flyingRef.current) {
      return;
    }
    flyingRef.current = true;
    setFly({ dir: direction === "right" ? 1 : -1, super: isSuper });
    timerRef.current = window.setTimeout(() => {
      flyingRef.current = false;
      setFly(null);
      onSwipe(direction);
    }, 280);
  };

  useEffect(() => {
    if (actionSignal === null) {
      return;
    }
    if (actionSignal.nonce === seenNonceRef.current) {
      return;
    }
    seenNonceRef.current = actionSignal.nonce;
    if (actionSignal.action === "nope") {
      startFly("left", false);
    } else {
      startFly("right", actionSignal.action === "super");
    }
    // startFly is stable enough for this signal-driven effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionSignal]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>): void => {
    if (flyingRef.current) return;
    draggingRef.current = true;
    startDrag(event.clientX, event.clientY);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>): void => {
    if (!draggingRef.current) {
      return;
    }
    moveDrag(event.clientX, event.clientY);
  };

  const finishSwipe = (): void => {
    if (!draggingRef.current) {
      return;
    }
    draggingRef.current = false;
    const result = endDrag();
    if (result !== null) {
      startFly(result, false);
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>): void => {
    if (flyingRef.current) return;
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    touchDirectionRef.current = "none";
    startDrag(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>): void => {
    const touch = event.touches[0];
    if (!touchStartRef.current) {
      return;
    }
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    if (touchDirectionRef.current === "none") {
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 8) {
        touchDirectionRef.current = "horizontal";
      } else if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 8) {
        touchDirectionRef.current = "vertical";
      }
    }

    if (touchDirectionRef.current === "horizontal") {
      event.preventDefault();
      moveDrag(touch.clientX, touch.clientY);
    }
  };

  const handleTouchEnd = (): void => {
    touchStartRef.current = null;
    touchDirectionRef.current = "none";
    const result = endDrag();
    if (result !== null) {
      startFly(result, false);
    }
  };

  const rotation = position.x / 20;

  const transform =
    fly !== null
      ? `translate(${fly.dir * 140}%, ${fly.dir * 6}%) rotate(${fly.dir * 18}deg)`
      : `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`;

  const likeOpacity = fly !== null && fly.dir === 1 ? 1 : Math.min(Math.max(position.x / 100, 0), 1);
  const nopeOpacity = fly !== null && fly.dir === -1 ? 1 : Math.min(Math.max(-position.x / 100, 0), 1);

  return (
    <div
      className="swipe-card"
      style={{
        transform,
        transition: fly !== null ? "transform 0.28s ease-in" : isDragging ? "none" : "transform 0.2s ease",
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={finishSwipe}
      onMouseLeave={finishSwipe}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <ProfileImage profile={profile} className="profile-image" />

      {(position.x > 40 || (fly !== null && fly.dir === 1)) &&
        (fly?.super ? (
          <div className="badge super-badge">SUPER LIKE</div>
        ) : (
          <div className="badge like-badge" style={{ opacity: likeOpacity }}>
            LIKE
          </div>
        ))}

      {(position.x < -40 || (fly !== null && fly.dir === -1)) && (
        <div className="badge nope-badge" style={{ opacity: nopeOpacity }}>
          NOPE
        </div>
      )}

      <button
        type="button"
        className="card-menu-button"
        aria-label={`${profile.name}のメニュー`}
        onMouseDown={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          onMenu(profile);
        }}
      >
        <DotsIcon size={20} />
      </button>

      <div className="card-content">
        <h2>
          {profile.name} <span className="card-age">{profile.age}</span>
        </h2>
        <p>{profile.bio}</p>
        <div className="card-meta">
          <span className="card-distance">
            <PinIcon size={14} />
            {profile.distanceKm} km
          </span>
          {profile.tags.map((tag) => (
            <span key={tag} className="card-tag">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
