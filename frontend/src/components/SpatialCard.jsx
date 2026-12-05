import { useEffect } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import CardFace, { CardBack, CARD_RADIUS } from './CardFace';
import { useFinePointer } from '../lib/hooks';
import { templateOf } from '../lib/templates';
import { useI18n } from '../i18n';

const SPRING = { stiffness: 160, damping: 18, mass: 0.6 };

// A card floating in 3D: it tilts towards the pointer, catches a moving highlight
// and flips to show its QR code. Tilt is off for touch screens and reduced motion.
export default function SpatialCard({ card, url, flipped = false, interactive = true, maxTilt = 14, shadow = true, className = '', placeholderName }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const tilt = interactive && fine && !reduce;
  const tpl = templateOf(card?.template);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const lx = useMotionValue(30);
  const ly = useMotionValue(20);
  const flip = useMotionValue(flipped ? 180 : 0);
  const srx = useSpring(rx, SPRING);
  const sry = useSpring(ry, SPRING);
  const sflip = useSpring(flip, { stiffness: 120, damping: 20 });
  const rotateY = useTransform([sry, reduce ? flip : sflip], ([a, b]) => a + b);
  const glare = useMotionTemplate`radial-gradient(circle at ${lx}% ${ly}%, rgba(255,255,255,0.32), rgba(255,255,255,0) 48%)`;

  useEffect(() => {
    flip.set(flipped ? 180 : 0);
  }, [flipped, flip]);

  const onMove = (event) => {
    if (!tilt) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    ry.set((px - 0.5) * maxTilt * 2);
    rx.set(-(py - 0.5) * maxTilt * 1.6);
    lx.set(px * 100);
    ly.set(py * 100);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    lx.set(30);
    ly.set(20);
  };

  const face = (
    <CardFace card={card} placeholderName={placeholderName}>
      {!reduce && <motion.div aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: glare }} />}
    </CardFace>
  );

  return (
    <div className={`relative [perspective:1400px] ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div className="relative" style={{ rotateX: srx, rotateY, transformStyle: 'preserve-3d' }}>
        <div
          className="relative [backface-visibility:hidden]"
          style={{
            borderRadius: CARD_RADIUS,
            boxShadow: shadow ? `0 40px 80px -30px rgba(0,0,0,0.85), 0 0 70px -20px ${tpl.glow}` : undefined,
          }}
        >
          {face}
        </div>
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ borderRadius: CARD_RADIUS }}>
          <CardBack card={card} url={url} scanLabel={t('card.scan')} publishLabel={t('card.publishForQr')} />
        </div>
      </motion.div>
    </div>
  );
}
