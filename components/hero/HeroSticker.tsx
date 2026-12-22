import { PixelsAvatar } from "@winkfold/avatars/server";

/*
 * Animated pixel stickers from Winkfold (MIT), drawn on the server as plain
 * SVG with CSS animation: no JavaScript is sent for them. The Pixels set
 * matches the pixel scene, and both picks use its blues, close to the site's
 * own accent. Motion "auto" keeps them still for visitors who ask for
 * reduced motion.
 */

/** Sticker slapped next to the hero greeting. It sits in an inline box one
 *  line tall so it never changes the heading's line height. */
export function HeroSticker({ avatar = "pixels/spark" }: { avatar?: "pixels/spark" | "pixels/crown" }) {
  return (
    <span className="hero-sticker" aria-hidden="true">
      {/* Centring and tilt live on this wrapper. */}
      <span className="hero-sticker__art">
        <PixelsAvatar avatar={avatar} size="100%" motion="auto" />
      </span>
    </span>
  );
}

/** A second one, small, sitting on the footer line. */
export function FooterSticker({ avatar = "pixels/crown" }: { avatar?: "pixels/spark" | "pixels/crown" }) {
  return (
    <span className="footer-sticker" aria-hidden="true">
      <PixelsAvatar avatar={avatar} size="100%" motion="auto" />
    </span>
  );
}
