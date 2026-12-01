import {
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  GraduationCap,
  Heart,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CAMPUS_ZONES, DEPARTMENTS } from '../data/seedData';
import type { CampusZoneId, Category, Department, Product } from '../types/market';
import { SafeImage } from './SafeImage';

interface HomeFeedViewProps {
  products: Product[];
  wishlistIds: string[];
  selectedDepartment: Department;
  onSelectDepartment: (dept: Department) => void;
  selectedCategory: Category;
  onSelectCategory: (cat: Category) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenCreateListing: () => void;
  onOpenVerification: () => void;
  isVerified: boolean;
  departmentFocusMode?: boolean;
}

const QUICK_CATEGORIES: {
  id: Exclude<Category, '전체'>;
  label: string;
  bg: string;
  iconColor: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: '전공서적',
    label: '전공서적',
    bg: 'bg-[#EDE7FA]',
    iconColor: 'text-[#4E358A]',
    icon: BookOpen,
  },
  {
    id: '실습기구',
    label: '실습기구',
    bg: 'bg-[#FEF3C7]',
    iconColor: 'text-[#B45309]',
    icon: Wrench,
  },
  {
    id: '원룸/자취',
    label: '원룸/자취',
    bg: 'bg-[#E8E5F8]',
    iconColor: 'text-[#4F46E5]',
    icon: MapPin,
  },
  {
    id: '과잠/굿즈',
    label: '과잠/굿즈',
    bg: 'bg-[#FDE8E8]',
    iconColor: 'text-[#A81B24]',
    icon: GraduationCap,
  },
];

export function HomeFeedView({
  products,
  wishlistIds,
  selectedDepartment,
  onSelectDepartment,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onToggleWishlist,
  onOpenCreateListing,
  onOpenVerification,
  isVerified,
  departmentFocusMode = false,
}: HomeFeedViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState<CampusZoneId | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'latest' | 'price_asc' | 'popular'>('latest');
  const [onlyTimeDeals, setOnlyTimeDeals] = useState(false);
  const [showZoneMenu, setShowZoneMenu] = useState(false);
  const [showNoticePanel, setShowNoticePanel] = useState(false);

  const timeDealProducts = useMemo(
    () => products.filter((p) => p.isTimeDeal),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedDepartment !== '전체' && p.departmentTag !== selectedDepartment) {
        return false;
      }
      if (selectedCategory !== '전체' && p.category !== selectedCategory) {
        return false;
      }
      if (selectedZone !== 'all' && !p.preferredZoneIds.includes(selectedZone)) {
        return false;
      }
      if (onlyTimeDeals && !p.isTimeDeal) {
        return false;
      }
      if (query) {
        const hay = `${p.title} ${p.description} ${p.departmentTag} ${p.category} ${p.sellerName}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sortOrder === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === 'popular') {
      return [...list].sort((a, b) => b.likesCount - a.likesCount);
    }
    return list;
  }, [products, selectedDepartment, selectedCategory, selectedZone, onlyTimeDeals, searchQuery, sortOrder]);

  return (
    <div className="pb-24 md:pb-12">
      {/* Mobile / Compact Campus Header */}
      <div className="flex items-center justify-between gap-3 py-3 md:hidden">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowZoneMenu((v) => !v)}
            className="flex items-center gap-1 text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap"
          >
            <span>
              {selectedZone === 'all'
                ? '인하공전 캠퍼스'
                : CAMPUS_ZONES[selectedZone]?.shortName}
            </span>
            <ChevronDown className="h-4 w-4 text-slate-500" />
          </button>

          {showZoneMenu && (
            <div className="absolute left-0 top-10 z-30 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setSelectedZone('all');
                  setShowZoneMenu(false);
                }}
                className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                  selectedZone === 'all'
                    ? 'bg-[#F3EFFB] text-[#4E358A]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                인하공전 캠퍼스 전체
              </button>
              {Object.values(CAMPUS_ZONES).map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    setSelectedZone(zone.id);
                    setShowZoneMenu(false);
                  }}
                  className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                    selectedZone === zone.id
                      ? 'bg-[#F3EFFB] text-[#4E358A]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {zone.shortName}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenVerification}
            className="flex items-center gap-1 rounded-xl bg-[#F3EFFB] px-2.5 py-1.5 text-xs font-semibold text-[#4E358A] whitespace-nowrap"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{isVerified ? '재학생 인증됨' : '학생 인증'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNoticePanel((v) => !v)}
            aria-label="캠퍼스 거래 알림"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#A81B24]" />
          </button>
        </div>
      </div>

      {/* Campus Activity Notification Drawer (if opened) */}
      {showNoticePanel && (
        <div className="mb-4 rounded-2xl border border-[#E6DDF7] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#4E358A]">캠퍼스 안심 거래 알림</span>
            <button
              type="button"
              onClick={() => setShowNoticePanel(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              닫기
            </button>
          </div>
          <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
            <li className="flex items-center justify-between py-1 border-b border-slate-100">
              <span>비행기조종사님이 7호관 로비 공강 거래를 제안했습니다.</span>
              <span className="text-slate-400 tabular-nums">1분 전</span>
            </li>
            <li className="flex items-center justify-between py-1">
              <span>항공기계과 23학번 학우가 7호관 앞에서 직거래를 완료했어요.</span>
              <span className="text-slate-400 tabular-nums">3분 전</span>
            </li>
          </ul>
        </div>
      )}

      {/* Desktop Hero & Search Toolbar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center mb-5">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs focus-within:border-[#4E358A] focus-within:ring-2 focus-within:ring-[#4E358A]/10">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공서적, 실습복, 공구 검색..."
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
            <button
              type="button"
              onClick={() => setOnlyTimeDeals((v) => !v)}
              title="공강 타임특가만 보기"
              className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                onlyTimeDeals
                  ? 'bg-[#4E358A] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{onlyTimeDeals ? '타임특가 필터' : '필터'}</span>
            </button>
          </div>
        </div>

        {/* Zone & Verification controls on desktop */}
        <div className="hidden lg:flex lg:col-span-5 items-center justify-end gap-2.5">
          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value as CampusZoneId | 'all')}
            aria-label="캠퍼스 직거래 존 선택"
            className="min-h-[42px] rounded-2xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#4E358A]"
          >
            <option value="all">캠퍼스 직거래 존 전체</option>
            {Object.values(CAMPUS_ZONES).map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.shortName} ({zone.sublabel})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenVerification}
            className="min-h-[42px] flex items-center gap-1.5 rounded-2xl bg-[#F3EFFB] px-3.5 text-xs font-bold text-[#4E358A] hover:bg-[#EAE2FA] transition-colors whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{isVerified ? '인하공전 학생 인증됨' : '학생 인증하기'}</span>
          </button>
        </div>
      </div>

      {/* Live Campus Activity Strip */}
      <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-[#F3EFFB] px-4 py-2.5 border border-[#E8DFF8]">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 min-w-0">
          <span className="h-2 w-2 rounded-full bg-[#4E358A] shrink-0" />
          <p className="truncate">
            방금 <strong className="font-bold text-[#4E358A]">7호관 앞</strong>에서 23학번 학우가 거래를 완료했어요
          </p>
        </div>
        <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
          3분 전
        </span>
      </div>

      {/* Department Tabs */}
      <div className="mb-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {DEPARTMENTS.map((dept) => {
          const active = selectedDepartment === dept;
          return (
            <button
              key={dept}
              type="button"
              onClick={() => onSelectDepartment(dept)}
              className={`min-h-[38px] rounded-full px-4 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#4E358A] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-[#4E358A]/40 hover:text-[#4E358A]'
              }`}
            >
              {dept}
            </button>
          );
        })}
      </div>

      {/* Quick Category Icons (4-column grid matching screenshot) */}
      <div className="mb-7 grid grid-cols-4 gap-2.5 sm:gap-4">
        {QUICK_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(active ? '전체' : cat.id)}
              className={`flex flex-col items-center justify-center rounded-2xl p-3 sm:py-4 transition-all border ${
                active
                  ? 'bg-[#F3EFFB] border-[#4E358A] shadow-xs'
                  : 'bg-white border-slate-100 hover:border-slate-200'
              }`}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${cat.bg} ${cat.iconColor}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="mt-2 text-xs font-semibold text-slate-800 whitespace-nowrap">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Section 1: 공강 시간 타임특가 */}
      {!departmentFocusMode && timeDealProducts.length > 0 && (
        <section className="mb-8">
          <div className="mb-3.5 flex items-baseline justify-between">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                공강 시간 타임특가
              </h2>
              <span className="text-xs font-medium text-slate-500">
                지금 캠퍼스 득템 찬스
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOnlyTimeDeals((v) => !v)}
              className="flex items-center gap-0.5 text-xs font-semibold text-[#4E358A] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{onlyTimeDeals ? '전체보기' : '더보기'}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
            {timeDealProducts.map((item) => (
              <article
                key={item.id}
                onClick={() => onSelectProduct(item)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:shadow-md transition-all flex flex-col sm:flex-row"
              >
                <div className="relative aspect-[16/10] sm:w-52 sm:aspect-auto shrink-0 overflow-hidden bg-slate-100">
                  <SafeImage
                    src={item.imageUrls[0]}
                    alt={item.title}
                    fallbackLabel={item.category}
                    className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-lg bg-[#A81B24] px-2.5 py-1 text-[11px] font-bold text-white shadow-xs tabular-nums">
                    <Clock className="h-3 w-3" />
                    <span>공강 {item.timeDealMinutesLeft ?? 30}분 전 마감</span>
                  </div>
                  {item.discountPercent && (
                    <div className="absolute right-2.5 bottom-2.5 rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                      {item.discountPercent}% OFF
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4E358A]">
                      <span>{item.departmentTag}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500 font-medium">
                        {CAMPUS_ZONES[item.preferredZoneIds[0]]?.shortName ?? '7호관 로비'}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm sm:text-base font-bold text-slate-900 line-clamp-2 group-hover:text-[#4E358A] transition-colors">
                      {item.title}
                    </h3>
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                      ₩{item.price.toLocaleString()}
                    </span>
                    {item.originalPrice && (
                      <span className="text-xs text-slate-400 line-through tabular-nums">
                        ₩{item.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Section 2: 실시간 캠퍼스 장터 */}
      <section>
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              {departmentFocusMode && selectedDepartment !== '전체'
                ? `${selectedDepartment} 전공 장터`
                : '실시간 캠퍼스 장터'}
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {filteredProducts.length}건
            </span>
          </div>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
            aria-label="정렬 기준"
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#4E358A]"
          >
            <option value="latest">최신순</option>
            <option value="price_asc">낮은 가격순</option>
            <option value="popular">찜 많은순</option>
          </select>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-800">조건에 맞는 캠퍼스 물품이 아직 없습니다.</p>
            <p className="mt-1 text-xs text-slate-500">
              필터를 초기화하거나 첫 번째 물품을 등록해 보세요.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onSelectDepartment('전체');
                  onSelectCategory('전체');
                  setSelectedZone('all');
                  setOnlyTimeDeals(false);
                }}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                필터 초기화
              </button>
              <button
                type="button"
                onClick={onOpenCreateListing}
                className="rounded-xl bg-[#4E358A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3C2670]"
              >
                + 물품 등록하기
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((product) => {
              const liked = wishlistIds.includes(product.id);
              const mainZone = CAMPUS_ZONES[product.preferredZoneIds[0]]?.shortName ?? '7호관 로비';

              return (
                <article
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all flex md:flex-col gap-3.5"
                >
                  {/* Thumbnail */}
                  <div className="relative h-28 w-28 md:h-48 md:w-full shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <SafeImage
                      src={product.imageUrls[0]}
                      alt={product.title}
                      fallbackLabel={product.category}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product.id);
                      }}
                      aria-label={liked ? '찜 해제' : '찜하기'}
                      className="absolute right-2 bottom-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/45 text-white backdrop-blur-xs hover:bg-slate-950/65 transition-colors"
                    >
                      <Heart
                        className={`h-4 w-4 ${liked ? 'fill-[#A81B24] text-[#A81B24]' : 'text-white'}`}
                      />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#4E358A]">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {product.sellerDepartment} {product.sellerYear}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-slate-400 font-medium shrink-0 tabular-nums">
                          {product.relativeTime}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-sm sm:text-[15px] font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-[#4E358A] transition-colors">
                        {product.title}
                      </h3>

                      <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#4E358A] shrink-0" />
                        <span className="truncate">{mainZone} 직거래 희망</span>
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                          ₩{product.price.toLocaleString()}
                        </span>
                        {product.allowPriceOffer && (
                          <span className="rounded-md bg-[#F3EFFB] px-2 py-0.5 text-[10px] font-bold text-[#4E358A] whitespace-nowrap">
                            가격제안 가능
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-slate-400 tabular-nums shrink-0">
                        <span className="flex items-center gap-0.5">
                          <Heart className="h-3.5 w-3.5" />
                          {product.likesCount + (liked ? 1 : 0)}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {product.chatsCount}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Mobile Floating + 글쓰기 Button */}
      <button
        type="button"
        onClick={onOpenCreateListing}
        className="md:hidden fixed right-4 bottom-20 z-30 flex items-center gap-1.5 rounded-full bg-[#A81B24] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#A81B24]/30 active:scale-95 transition-transform"
      >
        <Plus className="h-4 w-4" />
        <span>글쓰기</span>
      </button>
    </div>
  );
}
