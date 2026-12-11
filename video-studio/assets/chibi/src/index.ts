// API cong khai cua chibi.js.
export { createChibiStage, speechAt, type ChibiStage } from './stage.ts';
export { createChibi, LOOKS, type Chibi, type ChibiOptions, type Expr, type Gesture } from './rig.ts';
export { ROSTER, byId } from '../../lineart/src/cast/roster.ts';
export { SKINS, skinById, withSkin, type Skin } from '../../lineart/src/cast/skins.ts';
export { GESTURES, EXPRS, applyTinhCach, tinhCachById, type TinhCach, type Dien } from '../../lineart/src/cast/tinh-cach.ts';
export { el, g, fill, line, flat, shade, OUT, W } from './svg.ts';
export { MOCAP } from './mocap-clips.ts';
export { DAN_PHU, danPhuById } from './dan-phu.ts';
