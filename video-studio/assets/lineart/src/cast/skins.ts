// skins.ts: skin theo vai. Nhan vat (khuon mat, dang, mau da, toc, kinh, giong) co dinh trong roster;
// skin la bo do theo vai: trang phuc, mau, mu, do deo, dao cu. Cach dien (cu chi, bieu cam) nam o tinh-cach.ts.
// Dung chung cho line-art va chibi:  L.add('bac-si-minh', { ..., skin: 'sep' })
//
// Quy tac:
//  - Khong co `skin` thi nhan vat mac bo do khoa trong roster (nhu truoc day).
//  - Skin chi duoc dung cac mau ve da co trong ca hai rig (xem SUPPORTED trong chibi/src/rig.ts).
//    Mau do moi (vest, ao khoac dai...) phai ve them vao ca hai rig truoc, roi moi them skin.
//  - Kinh ('glasses') la dac diem khuon mat nen di theo nhan vat, khong theo skin.
import type { Spec } from './rig.ts';
import { byId } from './roster.ts';

type Outfit = Pick<Spec, 'top' | 'topColor' | 'sleeve' | 'bottom' | 'bottomColor' | 'hat' | 'hatColor' | 'extras' | 'prop' | 'propColor' | 'shoeColor'>;

export interface Skin {
  id: string;
  label: string;
  outfit: Outfit;
}

const fromRoster = (id: string, label: string): Skin => {
  const s = byId(id);
  return {
    id: label, label: s.role,
    outfit: {
      top: s.top, topColor: s.topColor, sleeve: s.sleeve, bottom: s.bottom, bottomColor: s.bottomColor,
      hat: s.hat, hatColor: s.hatColor, extras: (s.extras ?? []).filter((e) => e !== 'glasses'), prop: s.prop, propColor: s.propColor, shoeColor: s.shoeColor,
    },
  };
};

const LIST: Skin[] = [
  // Bo do rieng cho cac vai ngoai dan
  {
    id: 'sep', label: 'Sep / giam doc',
    outfit: { top: 'jacket', topColor: '#2f3441', sleeve: 'long', bottom: 'trousers', bottomColor: '#1f232b', extras: ['tie'], prop: 'none', shoeColor: '#1b1b1b' },
  },
  {
    id: 'luat-su', label: 'Luat su',
    outfit: { top: 'jacket', topColor: '#3b3f4a', sleeve: 'long', bottom: 'trousers', bottomColor: '#2b2d34', extras: [], prop: 'books', propColor: '#6b4f3a', shoeColor: '#1b1b1b' },
  },
  {
    id: 'nhan-vien-van-phong', label: 'Nhan vien van phong',
    outfit: { top: 'shirt', topColor: '#ece6d6', sleeve: 'long', bottom: 'trousers', bottomColor: '#2f3540', extras: ['tie'], prop: 'briefcase' },
  },
  {
    id: 'tho-may', label: 'Tho may',
    outfit: { top: 'shirt', topColor: '#d9c7a0', sleeve: 'long', bottom: 'trousers', bottomColor: '#4a3f36', hat: 'none', extras: [], prop: 'none', shoeColor: '#3a2f28' },
  },
  // Bo do theo nghe da co trong dan: ai cung mac duoc
  fromRoster('bac-si-minh', 'bac-si'),
  fromRoster('dieu-duong-lan', 'dieu-duong'),
  fromRoster('can-bo-thu', 'can-bo-kiem-dich'),
  fromRoster('anh-tuan', 'cong-nhan'),
  fromRoster('anh-khoa', 'hanh-khach'),
];

export const SKINS: Record<string, Skin> = Object.fromEntries(LIST.map((s) => [s.id, s]));

export const skinById = (id: string): Skin => {
  const s = SKINS[id];
  if (!s) throw new Error(`unknown skin ${id} (co: ${Object.keys(SKINS).join(', ')})`);
  return s;
};

/** Tra ve Spec cua nhan vat mac skin: giu nguyen than the, toc, kinh, dang di; thay toan bo bo do. */
export function withSkin(spec: Spec, skinId?: string): Spec {
  if (!skinId) return spec;
  const sk = skinById(skinId);
  const glasses = (spec.extras ?? []).includes('glasses');
  const extras = [...(sk.outfit.extras ?? [])];
  if (glasses && !extras.includes('glasses')) extras.push('glasses');
  // Skin thay TOAN BO bo do: mu va dao cu khong khai thi bo, khong giu cua bo do goc trong roster.
  return { ...spec, hat: 'none', hatColor: undefined, prop: 'none', propColor: undefined, ...sk.outfit, extras };
}
