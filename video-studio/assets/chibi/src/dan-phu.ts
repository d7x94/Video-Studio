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
  S({ id: 'be-bo', name: 'Bé Bo', role: 'Em bé trai', build: 'baby', sex: 'nam', top:'shirt',topColor:'#8fd0e8',sleeve:'short',bottom:'shorts',bottomColor:'#4a7fb5',hair:'tuft',hairColor:'#3a2621',skin:'#f9ddcc' }),
  S({ id: 'be-na', name: 'Bé Na', role: 'Em bé gái', build: 'baby', sex: 'nu', top:'dress',topColor:'#f7a8c0',sleeve:'short',bottom:'plain',bottomColor:'#fdfdfc',hair:'pigtails',hairColor:'#4a2f26',skin:'#f9e0d0' }),
  S({ id: 'be-tin', name: 'Bé Tin', role: 'Trẻ mẫu giáo trai', build: 'child', sex: 'nam', height:0.88,top:'shirt',topColor:'#f2b134',sleeve:'short',bottom:'shorts',bottomColor:'#6b4a2e',hair:'curly',hairColor:'#2b211e',hat:'cap',hatColor:'#d9483b',skin:'#e9bc97' }),
  S({ id: 'ban-khoi', name: 'Khôi', role: 'Thiếu niên nam', build: 'teen', sex: 'nam', top:'jacket',topColor:'#3f6ea8',sleeve:'long',bottom:'trousers',bottomColor:'#2f3540',hair:'curly',hairColor:'#1f1715',prop:'backpack',propColor:'#d9483b',skin:'#f0cbac' }),
  S({ id: 'ban-vy', name: 'Vy', role: 'Thiếu niên nữ', build: 'teen', sex: 'nu', height:0.97,top:'aodai',topColor:'#fdfdfc',sleeve:'long',bottom:'plain',bottomColor:'#fdfdfc',hair:'ponytail',hairColor:'#241a18',prop:'books',skin:'#f8dfcd' }),
  S({ id: 'anh-huy', name: 'Anh Huy', role: 'Thanh niên giao hàng', build: 'adult', sex: 'nam', top:'jacket',topColor:'#e8762c',sleeve:'long',bottom:'trousers',bottomColor:'#2b2b2b',hair:'side',hairColor:'#3b2417',hat:'hardhat',hatColor:'#2f86d6',skin:'#e2b08a' }),
  S({ id: 'chi-thao', name: 'Chị Thảo', role: 'Cô gái trẻ', build: 'adult', sex: 'nu', height:0.95,top:'shirt',topColor:'#b79be0',sleeve:'short',bottom:'trousers',bottomColor:'#3d4f6b',hair:'long',hairColor:'#4a2a20',extras:['glasses'],skin:'#f7dcc9' }),
  S({ id: 'chu-tam', name: 'Chú Tám', role: 'Trung niên, nông dân', build: 'adult', sex: 'nam', top:'baba',topColor:'#6b5a3e',sleeve:'long',bottom:'wide',bottomColor:'#2b2b2b',hair:'short',hat:'nonla',extras:['mustache'],skin:'#c99372' }),
  S({ id: 'co-ut', name: 'Cô Út', role: 'Trung niên, chủ quán', build: 'adult', sex: 'nu', height:0.94,top:'baba',topColor:'#2f9e8f',sleeve:'long',bottom:'wide',bottomColor:'#33261f',hair:'curly',hairColor:'#2b1b16',prop:'basket',skin:'#e6b795' }),
  S({ id: 'bac-hai', name: 'Bác Hai', role: 'Sắp nghỉ hưu', build: 'adult', sex: 'nam', height:1.02,top:'shirt',topColor:'#dfe6ea',sleeve:'short',bottom:'trousers',bottomColor:'#4a4f57',hair:'bald',hairColor:'#8d8780',extras:['glasses','tie'],prop:'briefcase',skin:'#eac3a3' }),
  S({ id: 'ba-tu', name: 'Bà Tư', role: 'Bà ngoại', build: 'elder', sex: 'nu', height:0.93,stoop:8,top:'baba',topColor:'#8a3f55',sleeve:'long',bottom:'wide',bottomColor:'#2b2b2b',hair:'bun',hairColor:'#d9d5cd',extras:['glasses'],prop:'cane',skin:'#e8c0a0' }),
  S({ id: 'cu-loi', name: 'Cụ Lợi', role: 'Cụ ông rất già', build: 'elder', sex: 'nam', height:0.9,stoop:14,top:'baba',topColor:'#d8d2c4',sleeve:'long',bottom:'wide',bottomColor:'#5a5248',hair:'bald',hairColor:'#eeeeee',extras:['beard','mustache','browdam'],prop:'cane',skin:'#ddb292' }),
];

export const danPhuById = (id: string): Spec | undefined => DAN_PHU.find((s) => s.id === id);
