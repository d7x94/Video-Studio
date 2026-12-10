// dan-phu.ts: nhan vat phu cho chibi, NGOAI dan 12 nhan vat da khoa (roster.ts, LOOKS khong doi).
// Dung cho video can nhieu vai cung nghe: nguoi moi vao nghe, tai xe lau nam co ria, nhan vien ao phan quang.
// Mau da, toc: mau da mac dinh cua chibi, toc lay tu hairColor cua Spec. Chi co ban chibi (uniform, curly, vestlime,
// mustache, browdam chua ve trong line-art): dung voi line-art se bao loi o checkSpec.
//   C.add("tai-xe-gia", { x: 540, y: 1500, limbs: "que" })      // tim trong dan phu khi id khong co trong roster
import type { Spec } from '../../lineart/src/cast/rig.ts';

const S = (o: Record<string, unknown>) => o as unknown as Spec;

export const DAN_PHU: Spec[] = [
  S({ id: 'tai-xe-moi', name: 'Tài xế mới', role: 'Tài xế xe tải, người mới vào nghề', build: 'adult', sex: 'nam',
    top: 'shirt', topColor: '#7b8794', sleeve: 'long', bottom: 'trousers', bottomColor: '#3a4452',
    hair: 'curly', hairColor: '#3b2417', extras: ['vest', 'browdam'], prop: 'none', shoeColor: '#2b2b2b' }),
  S({ id: 'tai-xe-gia', name: 'Tài xế lâu năm', role: 'Tài xế xe tải, đồng phục có mũ', build: 'elder', sex: 'nam', height: 0.97, stoop: 4,
    top: 'uniform', topColor: '#2f7a3c', sleeve: 'long', bottom: 'trousers', bottomColor: '#2a5c32',
    hair: 'short', hairColor: '#cfcfcf', hat: 'cap', hatColor: '#2f7a3c', extras: ['mustache', 'browdam'], prop: 'none', shoeColor: '#2b2b2b' }),
  S({ id: 'nhan-vien-vang', name: 'Nhân viên áo phản quang', role: 'Nhân viên bốc xếp', build: 'adult', sex: 'nam',
    top: 'shirt', topColor: '#e8e8e0', sleeve: 'long', bottom: 'trousers', bottomColor: '#3a4452',
    hair: 'short', hairColor: '#2b211e', extras: ['vestlime'], prop: 'none', shoeColor: '#2b2b2b' }),
  S({ id: 'ong-chu-ria', name: 'Ông chủ có ria', role: 'Chủ xưởng, người cao tuổi', build: 'elder', sex: 'nam', height: 0.97, stoop: 6,
    top: 'jacket', topColor: '#8a5a3c', sleeve: 'long', bottom: 'trousers', bottomColor: '#3b3b3b',
    hair: 'short', hairColor: '#e5e5e5', extras: ['mustache', 'browdam'], prop: 'clipboard', shoeColor: '#2b2b2b' }),
];

export const danPhuById = (id: string): Spec | undefined => DAN_PHU.find((s) => s.id === id);
