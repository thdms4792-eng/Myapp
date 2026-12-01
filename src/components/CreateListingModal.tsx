import {
  BarChart2,
  BookOpen,
  Camera,
  Check,
  Clock,
  Lightbulb,
  MapPin,
  QrCode,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  CAMPUS_ZONES,
  DEPARTMENTS,
  FREE_PERIOD_SLOTS,
  IMG_CALCULUS,
  IMG_CALIPER,
  IMG_CS_BOOKS,
  IMG_UNIFORM,
} from '../data/seedData';
import type { CampusZoneId, Category, Department, Product, StudentProfile } from '../types/market';
import { SafeImage } from './SafeImage';

interface CreateListingModalProps {
  isOpen: boolean;
  profile: StudentProfile;
  onClose: () => void;
  onCreateProduct: (product: Product) => Promise<void>;
}

const PRESET_IMAGES = [
  { label: '전공교재(C언어)', url: IMG_CS_BOOKS },
  { label: '미적분학 교재', url: IMG_CALCULUS },
  { label: '정밀 실습키트', url: IMG_CALIPER },
  { label: '실습 유니폼', url: IMG_UNIFORM },
];

const CATEGORY_OPTIONS: Exclude<Category, '전체'>[] = [
  '전공서적',
  '실습기구',
  '원룸/자취',
  '과잠/굿즈',
];

export function CreateListingModal({
  isOpen,
  profile,
  onClose,
  onCreateProduct,
}: CreateListingModalProps) {
  const [title, setTitle] = useState('C언어 콘서트 개정3판 (거의 새책, 필기 없음)');
  const [category, setCategory] = useState<Exclude<Category, '전체'>>('전공서적');
  const [departmentTag, setDepartmentTag] = useState<Exclude<Department, '전체'>>('컴퓨터정보과');
  const [priceText, setPriceText] = useState('17000');
  const [allowPriceOffer, setAllowPriceOffer] = useState(true);
  const [description, setDescription] = useState(
    '컴공과 1학년 전공 필수 강의에서 사용했던 교재입니다. 앞부분 1단원만 연필로 옅게 메모되어 있고, 나머지 단원은 형광펜 자국도 없는 깨끗한 상급 책입니다.',
  );
  const [selectedImages, setSelectedImages] = useState<string[]>([IMG_CS_BOOKS, IMG_CALCULUS]);
  const [selectedTimeSlots, setSelectedTimeSlots] = useState<string[]>([
    '1교시 전 (08:30 ~ 09:00)',
    '점심시간 (12:00 ~ 13:00)',
    '수업 종료 후 (17:30 이후 상시)',
  ]);
  const [selectedZones, setSelectedZones] = useState<CampusZoneId[]>(['building7', 'library']);
  const [barcodeScanned, setBarcodeScanned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const numericPrice = Number(priceText.replace(/\D/g, '')) || 0;
  const avgBenchmark = category === '전공서적' ? 18000 : category === '실습기구' ? 24000 : 30000;

  const toggleTimeSlot = (slotLabel: string) => {
    setSelectedTimeSlots((prev) =>
      prev.includes(slotLabel) ? prev.filter((s) => s !== slotLabel) : [...prev, slotLabel],
    );
  };

  const toggleZone = (zoneId: CampusZoneId) => {
    setSelectedZones((prev) => {
      if (prev.includes(zoneId)) {
        return prev.length > 1 ? prev.filter((z) => z !== zoneId) : prev;
      }
      return [...prev, zoneId];
    });
  };

  const handleBarcodeScan = () => {
    setBarcodeScanned(true);
    setTitle('C언어 콘서트 개정3판 (ISBN 9791156645146)');
    setCategory('전공서적');
    setPriceText('17000');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedImages((prev) => [...prev, reader.result as string].slice(0, 10));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || numericPrice <= 0) return;
    setSubmitting(true);
    try {
      const newProduct: Product = {
        id: `prod_${Date.now()}`,
        sellerId: profile.id,
        sellerName: profile.nickname,
        sellerDepartment: profile.department,
        sellerYear: profile.studentYear,
        sellerGpa: profile.mannerGpa,
        sellerGrade: profile.mannerGrade,
        sellerAvatar: profile.avatarUrl,
        title: title.trim(),
        description: description.trim() || '캠퍼스 내 직거래 희망합니다.',
        category,
        departmentTag,
        price: numericPrice,
        allowPriceOffer,
        conditionLabel: '상태: 최상',
        imageUrls: selectedImages.length > 0 ? selectedImages : [IMG_CS_BOOKS],
        preferredZoneIds: selectedZones.length > 0 ? selectedZones : ['building7'],
        preferredTimeSlots: selectedTimeSlots,
        likesCount: 0,
        chatsCount: 0,
        status: 'selling',
        createdAt: new Date().toISOString(),
        relativeTime: '방금 전',
      };
      await onCreateProduct(newProduct);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-listing-title"
    >
      <form
        onSubmit={handleSubmit}
        className="relative flex h-full sm:h-auto sm:max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden sm:rounded-3xl bg-white shadow-2xl"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
            <span>닫기</span>
          </button>
          <h2 id="create-listing-title" className="text-base font-extrabold text-slate-900">
            인하 캠퍼스 물품 등록
          </h2>
          <button
            type="submit"
            disabled={submitting}
            className="text-sm font-bold text-[#4E358A] hover:text-[#3C2670] disabled:opacity-50"
          >
            {submitting ? '등록 중' : '등록 완료'}
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Tip Banner */}
          <div className="flex items-start gap-3 rounded-2xl bg-[#F3EFFB] p-4 border border-[#E6DCF8]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#4E358A] shadow-2xs">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#4E358A]">인하공전 직거래 꿀팁</p>
              <p className="mt-0.5 text-xs text-slate-700">
                학우 간 거래는 평균 <strong className="font-bold text-[#4E358A]">18분 이내</strong>에 첫 채팅이 시작됩니다!
              </p>
            </div>
          </div>

          {/* Photo Section */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <label className="text-xs font-bold text-slate-800">
                사진 등록 <span className="font-medium text-slate-400">(필수 1장 이상)</span>
              </label>
              <button
                type="button"
                onClick={handleBarcodeScan}
                className="flex items-center gap-1 rounded-xl bg-[#F3EFFB] px-3 py-1.5 text-[11px] font-bold text-[#4E358A] hover:bg-[#EAE1FA] transition-colors"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{barcodeScanned ? 'ISBN 스캔 완료 ✓' : '전공서적 바코드 스캔'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              <label className="flex h-20 w-20 shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-[#4E358A] hover:text-[#4E358A] transition-colors">
                <Camera className="h-5 w-5" />
                <span className="mt-1 text-[11px] font-bold tabular-nums">
                  {selectedImages.length}/10
                </span>
                <span className="text-[10px]">사진 추가</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>

              {selectedImages.map((imgUrl, idx) => (
                <div
                  key={`${imgUrl}-${idx}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                >
                  <SafeImage src={imgUrl} alt={`업로드 사진 ${idx + 1}`} className="h-full w-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute left-1 top-1 rounded bg-[#4E358A] px-1.5 py-0.5 text-[9px] font-bold text-white">
                      대표
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImages((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                    }
                    aria-label="사진 삭제"
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-950/70 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick sample photo add */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400">빠른 샘플:</span>
              {PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setSelectedImages((prev) =>
                      prev.includes(preset.url) ? prev : [...prev, preset.url],
                    )
                  }
                  className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-800">글 제목</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: C언어 콘서트 개정3판 (필기 없음)"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-[#4E358A] focus:ring-2 focus:ring-[#4E358A]/10"
            />
          </div>

          {/* Category & Department Tags */}
          <div>
            <label className="mb-2 block text-xs font-bold text-slate-800">카테고리 및 학과 태그</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                    category === cat
                      ? 'bg-[#4E358A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{cat}</span>
                </button>
              ))}
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">관련 학과:</span>
              <select
                value={departmentTag}
                onChange={(e) =>
                  setDepartmentTag(e.target.value as Exclude<Department, '전체'>)
                }
                className="rounded-xl border border-[#DFD5F6] bg-[#F3EFFB] px-3 py-1.5 text-xs font-bold text-[#4E358A] outline-none"
              >
                {DEPARTMENTS.filter((d) => d !== '전체').map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Price & Avg Benchmark */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-800">판매 가격</label>
            <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-3 focus-within:border-[#4E358A]">
              <span className="text-base font-extrabold text-slate-900">₩</span>
              <input
                type="text"
                inputMode="numeric"
                value={numericPrice.toLocaleString()}
                onChange={(e) => setPriceText(e.target.value.replace(/\D/g, ''))}
                className="ml-2 w-full bg-transparent text-base font-extrabold text-slate-900 outline-none tabular-nums"
              />
              <span className="text-xs font-semibold text-slate-400">원</span>
            </div>

            <div className="mt-2.5 rounded-2xl bg-[#F8F6FC] p-3.5 border border-[#ECE6F7]">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <BarChart2 className="h-3.5 w-3.5 text-[#4E358A]" />
                  최근 동일 카테고리 학우 평균 거래가:
                </span>
                <span className="font-extrabold text-slate-900 tabular-nums">
                  ₩{avgBenchmark.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#4E358A] transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(15, (numericPrice / (avgBenchmark * 1.5)) * 100))}%`,
                  }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-[#ECE6F7]">
                <div>
                  <p className="text-xs font-bold text-slate-900">가격 제안 받기</p>
                  <p className="text-[11px] text-slate-500">학우들의 쿨거래 흥정 요청을 수락합니다</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={allowPriceOffer}
                  onClick={() => setAllowPriceOffer((v) => !v)}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    allowPriceOffer ? 'bg-[#4E358A]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform ${
                      allowPriceOffer ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">상세 설명</label>
              <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                {description.length} / 1,000자
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800 outline-none focus:border-[#4E358A]"
            />
          </div>

          {/* Campus Meetup Preferred Times */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Clock className="h-3.5 w-3.5 text-[#4E358A]" />
                캠퍼스 직거래 희망 시간
              </span>
              <span className="text-[11px] text-slate-400">복수 선택 가능</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {FREE_PERIOD_SLOTS.map((slot) => {
                const full = `${slot.label} (${slot.sub})`;
                const active = selectedTimeSlots.includes(full);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => toggleTimeSlot(full)}
                    className={`flex items-center gap-2.5 rounded-2xl p-3 text-left border transition-all ${
                      active
                        ? 'bg-[#4E358A] border-[#4E358A] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        active ? 'border-white bg-white text-[#4E358A]' : 'border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{slot.label}</p>
                      <p className={`text-[10px] truncate tabular-nums ${active ? 'text-white/80' : 'text-slate-400'}`}>
                        {slot.sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Campus Safe Locations */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <MapPin className="h-3.5 w-3.5 text-[#4E358A]" />
                캠퍼스 안심 거래 희망 장소
              </span>
              <span className="text-[11px] font-semibold text-[#4E358A]">인기 직거래 스팟</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.values(CAMPUS_ZONES).map((zone) => {
                const active = selectedZones.includes(zone.id);
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => toggleZone(zone.id)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition-colors border ${
                      active
                        ? 'bg-[#4E358A] text-white border-[#4E358A]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {active ? `✓ ${zone.shortName}` : `+ ${zone.shortName}`}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-white">
              선택된 캠퍼스 거래존:{' '}
              {selectedZones.map((id) => CAMPUS_ZONES[id]?.shortName).join(' & ')} · 안심 CCTV 설치 구역
            </p>
          </div>
        </div>

        {/* Sticky Footer Submit */}
        <div className="border-t border-slate-100 bg-white px-5 py-4">
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-[#4E358A] hover:bg-[#3C2670] text-sm font-bold text-white shadow-md shadow-[#4E358A]/20 transition-all disabled:opacity-60"
          >
            <Check className="h-4 w-4" />
            <span>{submitting ? '캠퍼스 피드에 등록 중...' : '내 물품 캠퍼스에 등록하기'}</span>
          </button>
          <p className="mt-2 text-center text-[11px] text-slate-400">
            등록 시 인하공전 재학생 피드에 실시간 노출됩니다.
          </p>
        </div>
      </form>
    </div>
  );
}
