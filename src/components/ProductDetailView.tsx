import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Handshake,
  Heart,
  MapPin,
  MessageSquare,
  Share2,
  Shield,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { CAMPUS_ZONES, FREE_PERIOD_SLOTS, IMG_CAMPUS_MAP } from '../data/seedData';
import type { CampusZoneId, Product } from '../types/market';
import { SafeImage } from './SafeImage';

interface ProductDetailViewProps {
  product: Product;
  isLiked: boolean;
  onBack: () => void;
  onToggleWishlist: (productId: string) => void;
  onStartChat: (product: Product, selectedZoneId: CampusZoneId) => void;
  onReserveMeetup: (
    product: Product,
    zoneId: CampusZoneId,
    timeSlotLabel: string,
  ) => Promise<void>;
}

const SELECTABLE_ZONE_IDS: CampusZoneId[] = [
  'building7',
  'library',
  'student_hall',
  'main_gate',
];

export function ProductDetailView({
  product,
  isLiked,
  onBack,
  onToggleWishlist,
  onStartChat,
  onReserveMeetup,
}: ProductDetailViewProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const [selectedZoneId, setSelectedZoneId] = useState<CampusZoneId>(
    product.preferredZoneIds[0] ?? 'building7',
  );
  const [showReserveSheet, setShowReserveSheet] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(
    `${FREE_PERIOD_SLOTS[1].label} (${FREE_PERIOD_SLOTS[1].sub})`,
  );
  const [reserving, setReserving] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const images = product.imageUrls.length > 0 ? product.imageUrls : [''];
  const currentZone = CAMPUS_ZONES[selectedZoneId] ?? CAMPUS_ZONES.building7;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // ignore clipboard restrictions
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2000);
  };

  const handleConfirmReserve = async () => {
    setReserving(true);
    try {
      await onReserveMeetup(product, selectedZoneId, selectedSlot);
      setShowReserveSheet(false);
    } finally {
      setReserving(false);
    }
  };

  return (
    <div className="pb-28 md:pb-12">
      {/* Top Bar */}
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-white px-4 py-3 border border-slate-100 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="text-base font-bold text-slate-900">물품 상세 &amp; 공강 직거래</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Share2 className="h-4 w-4" />
            <span>{shareCopied ? '링크 복사됨' : '공유'}</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-slate-50 px-3 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors tabular-nums"
          >
            <Heart
              className={`h-4 w-4 ${isLiked ? 'fill-[#A81B24] text-[#A81B24]' : 'text-slate-500'}`}
            />
            <span>{product.likesCount + (isLiked ? 1 : 0)}</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Image Gallery + Seller Profile */}
        <div className="lg:col-span-7 space-y-5">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
            <div className="relative aspect-[4/3] w-full bg-slate-100">
              <SafeImage
                src={images[imageIndex]}
                alt={product.title}
                fallbackLabel={product.category}
                className="h-full w-full object-cover"
              />

              {/* Top Left Certification Tags */}
              <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                <span className="rounded-full bg-[#4E358A]/90 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                  인하공전 공식인증
                </span>
                <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800 shadow-2xs">
                  대면 직거래
                </span>
              </div>

              {/* Photo Counter */}
              <button
                type="button"
                onClick={() => setImageIndex((prev) => (prev + 1) % images.length)}
                className="absolute right-3.5 bottom-3.5 flex items-center gap-1.5 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs tabular-nums"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>
                  {imageIndex + 1} / {images.length}
                </span>
              </button>
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2 p-3 bg-white border-t border-slate-100">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImageIndex(idx)}
                    className={`h-14 w-16 overflow-hidden rounded-xl border-2 transition-all ${
                      imageIndex === idx
                        ? 'border-[#4E358A] ring-2 ring-[#4E358A]/20'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={img} alt={`${product.title} ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Seller Credibility Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="relative h-12 w-12 shrink-0">
                <SafeImage
                  src={product.sellerAvatar}
                  alt={product.sellerName}
                  className="h-12 w-12 rounded-full object-cover border border-slate-200"
                />
                <span className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#4E358A] text-white ring-2 ring-white">
                  <CheckCircle2 className="h-3 w-3" />
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-slate-900">{product.sellerName}</span>
                  <span className="rounded-md bg-[#F3EFFB] px-2 py-0.5 text-[11px] font-bold text-[#4E358A]">
                    {product.sellerDepartment} {product.sellerYear.replace('학번', '')}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  인하공전 학생 인증 완료 · 재거래 희망률 98%
                </p>
              </div>
            </div>

            <div className="min-w-[140px] rounded-xl bg-[#F8F6FC] px-3.5 py-2.5 border border-[#ECE6F7]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-500">매너학점</span>
                <span className="font-extrabold text-[#4E358A] tabular-nums">
                  {product.sellerGpa.toFixed(2)}
                </span>
                <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-extrabold text-[#B45309]">
                  {product.sellerGrade}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#4E358A] to-[#B8862D]"
                  style={{ width: `${Math.min(100, (product.sellerGpa / 4.5) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Product Details Body */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.departmentTag}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.relativeTime}</span>
            </div>

            <h1 className="mt-2 text-xl sm:text-2xl font-extrabold leading-snug text-slate-900">
              {product.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                ₩{product.price.toLocaleString()}
              </span>
              {product.discountPercent && (
                <span className="rounded-lg bg-[#F3EFFB] px-2.5 py-1 text-xs font-extrabold text-[#4E358A] tabular-nums">
                  {product.discountPercent}% 할인
                </span>
              )}
              {product.originalPrice && (
                <span className="text-sm text-slate-400 line-through tabular-nums">
                  ₩{product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">
              {product.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F8F6FC] px-3 py-1.5 text-xs font-semibold text-slate-700 border border-[#ECE6F7]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#4E358A]" />
                {product.conditionLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F8F6FC] px-3 py-1.5 text-xs font-semibold text-slate-700 border border-[#ECE6F7]">
                <Clock className="h-3.5 w-3.5 text-[#4E358A]" />
                공강 직거래 가능
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F8F6FC] px-3 py-1.5 text-xs font-semibold text-slate-700 border border-[#ECE6F7]">
                <Shield className="h-3.5 w-3.5 text-[#4E358A]" />
                안심에스크로 적용
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Campus Safe Meetup Zone Selector & Action Module */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <div className="rounded-3xl border border-[#E5DCF6] bg-[#F5F1FC] p-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#4E358A]" />
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  인하공전 캠퍼스 안심 직거래 구역
                </h2>
              </div>
              <span className="text-xs font-bold text-[#4E358A] whitespace-nowrap">
                CCTV 설치구역
              </span>
            </div>

            {/* 4 Campus Spot Buttons */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {SELECTABLE_ZONE_IDS.map((zoneId) => {
                const zone = CAMPUS_ZONES[zoneId];
                const active = selectedZoneId === zoneId;
                return (
                  <button
                    key={zoneId}
                    type="button"
                    onClick={() => setSelectedZoneId(zoneId)}
                    className={`flex items-start gap-2 rounded-2xl p-3 text-left transition-all border ${
                      active
                        ? 'bg-[#4E358A] text-white border-[#4E358A] shadow-sm'
                        : 'bg-white text-slate-800 border-slate-200/80 hover:border-[#4E358A]/40'
                    }`}
                  >
                    <MapPin
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? 'text-white' : 'text-[#4E358A]'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{zone.shortName}</p>
                      <p
                        className={`mt-0.5 text-[11px] truncate ${
                          active ? 'text-white/80' : 'text-slate-500'
                        }`}
                      >
                        {zone.sublabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Campus Map Preview */}
            <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/80 bg-white shadow-xs">
              <div className="relative h-44 w-full">
                <SafeImage
                  src={IMG_CAMPUS_MAP}
                  alt="인하공전 캠퍼스 안심 직거래 지도"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="flex items-center gap-1.5 rounded-full bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-white shadow-lg whitespace-nowrap">
                    <span className="h-2 w-2 rounded-full bg-[#A81B24]" />
                    <span>추천: {currentZone.shortName}</span>
                  </div>
                  <div className="mt-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#4E358A] text-white ring-4 ring-[#4E358A]/30">
                    <MapPin className="h-4 w-4" />
                  </div>
                </div>
                <span className="absolute left-3 bottom-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-2xs">
                  실시간 캠퍼스 보안 순찰 구역
                </span>
              </div>
            </div>

            {/* Escrow Trust Notice */}
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-white p-3.5 border border-[#E7DFF7]">
              <Handshake className="mt-0.5 h-5 w-5 text-[#4E358A] shrink-0" />
              <p className="text-xs leading-relaxed text-slate-600">
                현장에서 실물 상태를 꼼꼼히 확인 후 <strong className="font-bold text-slate-900">&apos;구매확정&apos;</strong>을 누를 때까지 거래 대금이 안전하게 예치 및 보호됩니다.
              </p>
            </div>

            {/* Desktop Action Buttons */}
            <div className="mt-4 hidden lg:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onStartChat(product, selectedZoneId)}
                className="flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <MessageSquare className="h-4 w-4 text-[#4E358A]" />
                <span>1:1 채팅</span>
              </button>
              <button
                type="button"
                onClick={() => setShowReserveSheet(true)}
                className="flex-[1.5] min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[#A81B24] hover:bg-[#8E151D] text-sm font-bold text-white shadow-md shadow-[#A81B24]/20 transition-all"
              >
                <Zap className="h-4 w-4" />
                <span>공강 직거래 예약</span>
              </button>
            </div>
          </div>

          {/* Student Only Verification Banner */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EFFB] text-[#4E358A]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">인하공업전문대학 재학생 전용 거래</p>
                <p className="text-xs text-slate-500">외부인 사기 거래 100% 원천 차단</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 flex items-center gap-2.5 border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 py-3">
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label="찜하기"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700"
        >
          <Heart
            className={`h-5 w-5 ${isLiked ? 'fill-[#A81B24] text-[#A81B24]' : 'text-slate-400'}`}
          />
        </button>

        <div className="min-w-0 pr-1">
          <p className="text-[10px] font-semibold text-slate-400">직거래 희망가</p>
          <p className="text-base font-extrabold text-slate-900 tabular-nums">
            ₩{product.price.toLocaleString()}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartChat(product, selectedZoneId)}
          className="flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-slate-100 px-3.5 text-xs font-bold text-slate-800 whitespace-nowrap shrink-0"
        >
          <MessageSquare className="h-4 w-4" />
          <span>1:1 채팅</span>
        </button>

        <button
          type="button"
          onClick={() => setShowReserveSheet(true)}
          className="flex-1 flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#A81B24] px-4 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#A81B24]/25 whitespace-nowrap"
        >
          <Zap className="h-4 w-4" />
          <span>공강 직거래 예약</span>
        </button>
      </div>

      {/* Free Period Meetup Reservation Modal */}
      {showReserveSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 p-0 sm:p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">공강 직거래 시간 선택</h3>
            <p className="mt-1 text-xs text-slate-500">
              선택한 시간과 장소({currentZone.shortName})로 판매자에게 즉시 약속 제안을 보냅니다.
            </p>

            <div className="mt-4 space-y-2">
              {FREE_PERIOD_SLOTS.map((slot) => {
                const value = `${slot.label} (${slot.sub})`;
                const active = selectedSlot === value;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlot(value)}
                    className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left border transition-all ${
                      active
                        ? 'border-[#4E358A] bg-[#F3EFFB] text-[#4E358A]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-bold">{slot.label}</span>
                    <span className="text-xs font-medium tabular-nums">{slot.sub}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowReserveSheet(false)}
                className="flex-1 min-h-[46px] rounded-2xl bg-slate-100 text-sm font-bold text-slate-700"
              >
                취소
              </button>
              <button
                type="button"
                disabled={reserving}
                onClick={handleConfirmReserve}
                className="flex-[1.6] min-h-[46px] rounded-2xl bg-[#4E358A] hover:bg-[#3C2670] text-sm font-bold text-white"
              >
                {reserving ? '전송 중...' : '채팅으로 약속 제안 보내기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
