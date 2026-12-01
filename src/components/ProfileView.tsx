import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  GraduationCap,
  Handshake,
  Heart,
  Info,
  MessageSquare,
  Settings,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CAMPUS_ZONES, DEPARTMENTS } from '../data/seedData';
import { INHA_MARKET_SCHEMA_SQL } from '../lib/supabase';
import type { SupabaseSyncStatus } from '../services/marketService';
import type { Department, Product, StudentProfile } from '../types/market';
import { SafeImage } from './SafeImage';

interface ProfileViewProps {
  profile: StudentProfile;
  products: Product[];
  wishlistIds: string[];
  supabaseStatus: SupabaseSyncStatus;
  onSelectProduct: (product: Product) => void;
  onUpdateProfile: (updated: Partial<StudentProfile>) => Promise<void>;
  onOpenOnboarding: () => void;
}

export function ProfileView({
  profile,
  products,
  wishlistIds,
  supabaseStatus,
  onSelectProduct,
  onUpdateProfile,
  onOpenOnboarding,
}: ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<'selling' | 'completed' | 'wishlist'>('selling');
  const [showAllKeywords, setShowAllKeywords] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const [editNickname, setEditNickname] = useState(profile.nickname);
  const [editDepartment, setEditDepartment] = useState<Exclude<Department, '전체'>>(
    profile.department,
  );
  const [editYear, setEditYear] = useState(profile.studentYear);

  const mySelling = products.filter(
    (p) => p.sellerId === profile.id && p.status !== 'sold',
  );
  const myCompleted = products.filter(
    (p) => p.sellerId === profile.id && p.status === 'sold',
  );
  const myWishlist = products.filter((p) => wishlistIds.includes(p.id));

  const shownList =
    activeTab === 'selling'
      ? mySelling
      : activeTab === 'completed'
        ? myCompleted
        : myWishlist;

  const displayedKeywords = showAllKeywords
    ? profile.reviewKeywords
    : profile.reviewKeywords.slice(0, 5);

  const achievementRate = Math.min(100, Number(((profile.mannerGpa / 4.5) * 100).toFixed(1)));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateProfile({
      nickname: editNickname.trim() || profile.nickname,
      department: editDepartment,
      studentYear: editYear.trim() || profile.studentYear,
    });
    setEditOpen(false);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(INHA_MARKET_SCHEMA_SQL);
      setSqlCopied(true);
      window.setTimeout(() => setSqlCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="pb-24 md:pb-12 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Student Profile</h1>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="계정 및 Supabase 설정"
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Settings className="h-5 w-5" />
          </button>
          <SafeImage
            src={profile.avatarUrl}
            alt={profile.nickname}
            className="h-10 w-10 rounded-full object-cover border border-slate-200"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Hero Profile + Campus Manner GPA */}
        <div className="lg:col-span-5 space-y-5">
          {/* Purple Gradient Student Hero Card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4B328A] via-[#5A3EA1] to-[#6E51B8] p-6 text-white shadow-lg shadow-[#4E358A]/20">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 shrink-0">
                  <SafeImage
                    src={profile.avatarUrl}
                    alt={profile.nickname}
                    className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/40"
                  />
                  <span className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#B8862D] text-white ring-2 ring-[#4E358A]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-lg sm:text-xl font-extrabold">{profile.nickname}</h2>
                    <Star className="h-4 w-4 fill-[#FBBF24] text-[#FBBF24]" />
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm text-white/85 font-medium">
                    {profile.department} · {profile.studentYear}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="rounded-xl bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs transition-colors whitespace-nowrap"
              >
                프로필 수정
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                <GraduationCap className="h-3.5 w-3.5" />
                인하공전 공식인증 @itc.ac.kr
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5" />
                학생증 실명인증 완료 ✓
              </span>
            </div>
          </div>

          {/* Campus Manner GPA Card */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#4E358A]" />
                <h3 className="text-base font-extrabold text-slate-900">캠퍼스 매너학점</h3>
              </div>
              <span className="rounded-full bg-gradient-to-r from-[#8E691E] to-[#B8862D] px-3 py-1 text-xs font-bold text-white">
                {profile.mannerGrade} 학점 ({profile.mannerPercentile})
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-[#4E358A] tabular-nums">
                  {profile.mannerGpa.toFixed(2)}
                </span>
                <span className="text-base font-semibold text-slate-400 tabular-nums">/ 4.50</span>
              </div>
              <span className="text-xs font-bold text-slate-600 tabular-nums">
                달성률 {achievementRate}%
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4E358A] via-[#7A5AF8] to-[#C4933F]"
                style={{ width: `${achievementRate}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-[#F8F6FC] p-3 text-center">
                <Handshake className="mx-auto h-4 w-4 text-slate-500" />
                <p className="mt-1.5 text-[11px] text-slate-500">총 거래</p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900 tabular-nums">
                  {profile.totalTrades}회 성사
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8F6FC] p-3 text-center">
                <Heart className="mx-auto h-4 w-4 text-[#4E358A]" />
                <p className="mt-1.5 text-[11px] text-slate-500">재거래 희망률</p>
                <p className="mt-0.5 text-sm font-extrabold text-[#4E358A] tabular-nums">
                  {profile.retradeRate}%
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8F6FC] p-3 text-center">
                <Clock className="mx-auto h-4 w-4 text-slate-500" />
                <p className="mt-1.5 text-[11px] text-slate-500">평균 응답</p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900 tabular-nums">
                  {profile.avgResponseMinutes}분 이내
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl bg-[#F6F3FC] p-3.5 text-xs leading-relaxed text-slate-600">
              <Info className="mt-0.5 h-4 w-4 text-[#4E358A] shrink-0" />
              <p>
                매너학점은 캠퍼스 학우들의 실제 상호 평가로 산출되며,{' '}
                <strong className="font-bold text-slate-900">B0(3.0) 이하</strong> 시 교내 마켓 이용이 엄격히 제한됩니다.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Review Keywords + Tabbed Listings */}
        <div className="lg:col-span-7 space-y-6">
          {/* Review Keywords */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs">
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                학우들이 남긴 생생 후기 키워드
              </h3>
              <button
                type="button"
                onClick={() => setShowAllKeywords((v) => !v)}
                className="text-xs font-bold text-[#4E358A] hover:underline"
              >
                {showAllKeywords ? '접기' : '전체보기'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {displayedKeywords.map((kw) => (
                <div
                  key={kw.label}
                  className="inline-flex items-center gap-2 rounded-full border border-[#EAE3F7] bg-[#FAF8FE] px-3.5 py-2 text-xs font-semibold text-slate-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4E358A]" />
                  <span>{kw.label}</span>
                  <span className="font-extrabold text-[#4E358A] tabular-nums">{kw.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tabbed Listings */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('selling')}
                className={`min-h-[40px] rounded-xl text-xs font-bold transition-colors tabular-nums ${
                  activeTab === 'selling'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                판매 중 ({mySelling.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('completed')}
                className={`min-h-[40px] rounded-xl text-xs font-bold transition-colors tabular-nums ${
                  activeTab === 'completed'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                거래 완료 ({profile.totalTrades})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('wishlist')}
                className={`min-h-[40px] rounded-xl text-xs font-bold transition-colors tabular-nums ${
                  activeTab === 'wishlist'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                찜 목록 ({myWishlist.length})
              </button>
            </div>

            {shownList.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                {activeTab === 'completed'
                  ? `최근 완료된 거래 ${profile.totalTrades}건은 학기별 아카이브에 안전하게 보관되어 있습니다.`
                  : '해당 목록에 등록된 물품이 아직 없습니다.'}
              </div>
            ) : (
              <div className="space-y-3">
                {shownList.map((item) => (
                  <article
                    key={item.id}
                    onClick={() => onSelectProduct(item)}
                    className="flex cursor-pointer items-center gap-3.5 rounded-2xl border border-slate-100 bg-[#FAF9FD] p-3 hover:border-[#4E358A]/35 transition-colors"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <SafeImage
                        src={item.imageUrls[0]}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-1.5 top-1.5 rounded bg-[#4E358A] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {item.status === 'reserved' ? '예약중' : '판매중'}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-slate-900 truncate">{item.title}</h4>
                      <p className="mt-1 text-xs text-slate-500 truncate">
                        {CAMPUS_ZONES[item.preferredZoneIds[0]]?.name ?? '인하공전 7호관 로비'} ·{' '}
                        {item.relativeTime}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                          {item.price.toLocaleString()}원
                        </span>
                        <div className="flex items-center gap-2.5 text-xs text-slate-400 tabular-nums">
                          <span className="flex items-center gap-0.5">
                            <MessageSquare className="h-3.5 w-3.5" />
                            {item.chatsCount}
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Heart className="h-3.5 w-3.5" />
                            {item.likesCount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">학생 프로필 수정</h3>
              <button type="button" onClick={() => setEditOpen(false)} aria-label="닫기">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">닉네임</label>
              <input
                type="text"
                value={editNickname}
                onChange={(e) => setEditNickname(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#4E358A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">학과</label>
                <select
                  value={editDepartment}
                  onChange={(e) =>
                    setEditDepartment(e.target.value as Exclude<Department, '전체'>)
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#4E358A]"
                >
                  {DEPARTMENTS.filter((d) => d !== '전체').map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">학번</label>
                <input
                  type="text"
                  value={editYear}
                  onChange={(e) => setEditYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#4E358A]"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="flex-1 min-h-[44px] rounded-2xl bg-slate-100 text-sm font-bold text-slate-700"
              >
                취소
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-2xl bg-[#4E358A] text-sm font-bold text-white"
              >
                저장하기
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Account & Supabase Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">계정 및 Supabase 연동 설정</h3>
              <button type="button" onClick={() => setSettingsOpen(false)} aria-label="닫기">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F3EFFB] p-4 border border-[#E5DDF6]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#4E358A]">
                <Database className="h-4 w-4" />
                <span>Supabase 프로젝트 연결 상태</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                {supabaseStatus.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                onOpenOnboarding();
              }}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-2xl bg-[#4E358A] text-sm font-bold text-white"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>@itc.ac.kr 재학생 인증 화면 열기</span>
            </button>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Supabase 테이블 생성 SQL (선택)
                </span>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#4E358A] border border-slate-200 hover:bg-slate-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{sqlCopied ? '복사됨!' : 'SQL 복사'}</span>
                </button>
              </div>
              <pre className="max-h-40 overflow-auto rounded-xl bg-slate-900 p-3 text-[11px] font-mono text-slate-200">
                {INHA_MARKET_SCHEMA_SQL}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
