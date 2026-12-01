import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Navigation,
  Phone,
  Send,
  ShieldCheck,
  Smile,
  Video,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CAMPUS_ZONES, FREE_PERIOD_SLOTS, IMG_CAMPUS_MAP } from '../data/seedData';
import type { CampusZoneId, ChatMessage, ChatRoom, StudentProfile } from '../types/market';
import { SafeImage } from './SafeImage';

interface ChatViewProps {
  rooms: ChatRoom[];
  activeRoomId: string;
  messages: ChatMessage[];
  currentUser: StudentProfile;
  onSelectRoom: (roomId: string) => void;
  onSendMessage: (roomId: string, content: string) => Promise<void>;
  onConfirmProposal: (
    roomId: string,
    proposalId: string,
    newSlot?: string,
    newZoneId?: CampusZoneId,
  ) => Promise<void>;
  onOpenProductById: (productId: string) => void;
}

const QUICK_REPLIES = [
  '네 알겠습니다!',
  '7호관 로비 도착했습니다',
  '5분 늦을 것 같아요',
  '교재 상태 확인했어요!',
];

export function ChatView({
  rooms,
  activeRoomId,
  messages,
  currentUser,
  onSelectRoom,
  onSendMessage,
  onConfirmProposal,
  onOpenProductById,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [mobileShowRoom, setMobileShowRoom] = useState(true);
  const [rescheduleProposalId, setRescheduleProposalId] = useState<string | null>(null);
  const [selectedNewSlot, setSelectedNewSlot] = useState('오늘 (수) 13:30 ~ 13:45');
  const [selectedNewZone, setSelectedNewZone] = useState<CampusZoneId>('building7');
  const [escrowModalOpen, setEscrowModalOpen] = useState(false);
  const [escrowSent, setEscrowSent] = useState(false);
  const [directionsZone, setDirectionsZone] = useState<CampusZoneId | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeRoomId]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleSend = async (text?: string) => {
    const content = (text ?? draft).trim();
    if (!content || !activeRoom) return;
    if (!text) setDraft('');
    await onSendMessage(activeRoom.id, content);
  };

  return (
    <div className="pb-20 md:pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Chat Room List */}
        <aside
          className={`lg:col-span-4 rounded-3xl border border-slate-200/80 bg-white overflow-hidden shadow-2xs ${
            mobileShowRoom ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">캠퍼스 1:1 채팅</h2>
            <span className="rounded-full bg-[#F3EFFB] px-2.5 py-0.5 text-xs font-bold text-[#4E358A] tabular-nums">
              {rooms.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {rooms.map((room) => {
              const selected = activeRoom?.id === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    onSelectRoom(room.id);
                    setMobileShowRoom(true);
                  }}
                  className={`w-full flex items-center gap-3 p-4 text-left transition-colors ${
                    selected ? 'bg-[#F5F1FC]' : 'hover:bg-slate-50'
                  }`}
                >
                  <SafeImage
                    src={room.partnerAvatar}
                    alt={room.partnerName}
                    className="h-12 w-12 rounded-full object-cover shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {room.partnerName}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {room.lastMessageTime}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#4E358A] truncate">
                      {room.partnerDepartment} {room.partnerYear}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">{room.lastMessage}</p>
                  </div>
                  <SafeImage
                    src={room.productImage}
                    alt={room.productTitle}
                    className="h-11 w-11 rounded-xl object-cover shrink-0 border border-slate-100"
                  />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Chat Room */}
        {activeRoom && (
          <section
            className={`lg:col-span-8 flex flex-col rounded-3xl border border-slate-200/80 bg-[#FAF9FD] overflow-hidden shadow-xs min-h-[76vh] max-h-[84vh] ${
              mobileShowRoom ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between bg-white px-4 py-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileShowRoom(false)}
                  aria-label="채팅 목록"
                  className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base font-extrabold text-slate-900 truncate">
                      {activeRoom.partnerName}
                    </span>
                    <ShieldCheck className="h-4 w-4 text-[#4E358A] shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {activeRoom.partnerDepartment} {activeRoom.partnerYear} · 캠퍼스 채팅방
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    showToast('안심번호 통화 연결: 0507-1234-5678 (학생 보호 모드)')
                  }
                  aria-label="안심 통화"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-slate-700 hover:bg-slate-100"
                >
                  <Phone className="h-4 w-4" />
                </button>
                <SafeImage
                  src={activeRoom.partnerAvatar}
                  alt={activeRoom.partnerName}
                  className="h-9 w-9 rounded-full object-cover border border-slate-200"
                />
              </div>
            </div>

            {/* Pinned Product Card */}
            <div className="bg-white/95 px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onOpenProductById(activeRoom.productId)}
                className="flex items-center gap-3 min-w-0 text-left"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  <SafeImage
                    src={activeRoom.productImage}
                    alt={activeRoom.productTitle}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-slate-950/70 text-center text-[9px] font-bold text-white py-0.5">
                    안전거래
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-[#F3EFFB] px-1.5 py-0.5 text-[10px] font-bold text-[#4E358A]">
                      {activeRoom.productStatus === 'reserved' ? '예약중' : '판매중'}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {activeRoom.productTitle}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs">
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      {activeRoom.productPrice.toLocaleString()}원
                    </span>
                    <span className="flex items-center gap-0.5 text-[#4E358A] font-semibold">
                      거래장소 미리보기
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setEscrowModalOpen(true)}
                className="shrink-0 flex items-center gap-1.5 rounded-xl bg-[#EFEAFA] hover:bg-[#E4DCF7] px-3 py-2 text-xs font-bold text-[#4E358A] transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{escrowSent ? '예치 완료' : '안심 송금'}</span>
              </button>
            </div>

            {/* Campus Verification Notice */}
            <div className="mx-4 mt-3 flex items-center gap-2 rounded-2xl bg-[#EFEAFA] px-3.5 py-2.5 text-xs text-[#4E358A]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="font-medium truncate">
                인하공전 학생 인증 완료 · 7호관 및 학생식당 안전거래 거점 등록
              </span>
            </div>

            {toastMsg && (
              <div className="mx-4 mt-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white">
                {toastMsg}
              </div>
            )}

            {/* Chat Stream */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              <div className="flex justify-center">
                <span className="rounded-full bg-slate-200/75 px-3 py-1 text-[11px] font-medium text-slate-600">
                  오늘 캠퍼스 거래 대화
                </span>
              </div>

              {messages.map((msg) => {
                if (msg.messageType === 'system') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <span className="rounded-xl bg-[#F3EFFB] px-3.5 py-1.5 text-xs font-semibold text-[#4E358A] text-center">
                        {msg.content}
                      </span>
                    </div>
                  );
                }

                if (msg.messageType === 'proposal' && msg.proposal) {
                  const prop = msg.proposal;
                  const zone = CAMPUS_ZONES[prop.zoneId] ?? CAMPUS_ZONES.building7;
                  const isConfirmed = prop.status === 'confirmed';

                  return (
                    <div
                      key={msg.id}
                      className="rounded-3xl border border-[#E5DDF5] bg-white p-4 sm:p-5 shadow-xs space-y-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#4E358A]" />
                          <span className="text-sm font-extrabold text-slate-900">
                            공강 시간 직거래 약속 제안
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#F3EFFB] px-2.5 py-1 text-[11px] font-bold text-[#4E358A]">
                          <Calendar className="h-3 w-3" />
                          {isConfirmed ? '약속 확정됨' : '공강 일치 확인'}
                        </span>
                      </div>

                      {/* Time slot card */}
                      <div className="flex items-center gap-3 rounded-2xl bg-[#F6F3FC] p-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#4E358A] text-white">
                          <Clock className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 font-medium">거래 희망 시간</span>
                            <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-600 tabular-nums">
                              {prop.durationLabel}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm sm:text-base font-extrabold text-slate-900 tabular-nums">
                            {prop.timeSlotLabel}
                          </p>
                        </div>
                      </div>

                      {/* Location detail + Map */}
                      <div>
                        <p className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900">
                          <MapPin className="h-4 w-4 text-[#4E358A] shrink-0" />
                          <span>{prop.zoneDetail}</span>
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 pl-5">
                          <Video className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                          <span>{zone.securityNote}</span>
                        </p>

                        <div className="relative mt-2.5 overflow-hidden rounded-2xl border border-slate-200">
                          <SafeImage
                            src={IMG_CAMPUS_MAP}
                            alt={zone.name}
                            className="h-36 w-full object-cover"
                          />
                          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-2xs">
                            {zone.shortName} 실시간 안전지대
                          </span>
                          <button
                            type="button"
                            onClick={() => setDirectionsZone(prop.zoneId)}
                            className="absolute right-3 bottom-3 flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-900 shadow-md hover:bg-slate-50"
                          >
                            <Navigation className="h-3.5 w-3.5 text-[#4E358A]" />
                            <span>길찾기</span>
                          </button>
                        </div>
                      </div>

                      {/* No-Show Deposit Policy */}
                      <div className="rounded-2xl bg-[#F5F1FC] p-3.5 border border-[#E7DFF7]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 font-bold text-[#4E358A]">
                            <Lock className="h-3.5 w-3.5" />
                            노쇼 방지 안심 보증금 시스템
                          </span>
                          <span className="font-extrabold text-[#4E358A] tabular-nums">
                            ₩{prop.depositAmount.toLocaleString()} 동결
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                          약속 시간 10분 내 미도착 시 상대방에게 위약금으로 자동 송금되며 매너학점 페널티가 부여됩니다. 거래 완료 시 즉시 100% 환급됩니다.
                        </p>
                      </div>

                      {/* Confirmed Check-in Code or Action Buttons */}
                      {isConfirmed ? (
                        <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3">
                          <div className="flex items-center gap-2 text-emerald-800">
                            <CheckCircle2 className="h-5 w-5 shrink-0" />
                            <span className="text-xs sm:text-sm font-bold">
                              직거래 약속이 확정되었습니다
                            </span>
                          </div>
                          <span className="font-mono text-xs font-extrabold text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-emerald-200 tabular-nums">
                            {prop.checkinCode ?? 'INHA-2026'}
                          </span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRescheduleProposalId(prop.id)}
                            className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs sm:text-sm font-bold text-slate-800 transition-colors"
                          >
                            <Calendar className="h-4 w-4" />
                            <span>시간 변경 요청</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onConfirmProposal(activeRoom.id, prop.id)}
                            className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-2xl bg-[#4E358A] hover:bg-[#3C2670] text-xs sm:text-sm font-bold text-white shadow-sm transition-colors"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>약속 확정하기</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                }

                const isMine = msg.senderId === currentUser.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMine && (
                      <SafeImage
                        src={activeRoom.partnerAvatar}
                        alt={msg.senderName}
                        className="h-8 w-8 rounded-full object-cover shrink-0 mb-1"
                      />
                    )}

                    <div className={`max-w-[78%] ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
                      {!isMine && (
                        <div className="mb-1 flex items-center gap-1.5 text-[11px]">
                          <span className="font-bold text-slate-800">{msg.senderName}</span>
                          {msg.senderDepartment && (
                            <span className="text-slate-400">{msg.senderDepartment}</span>
                          )}
                        </div>
                      )}

                      <div className={`flex items-end gap-1.5 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div
                          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-2xs ${
                            isMine
                              ? 'bg-[#4E358A] text-white rounded-br-sm'
                              : 'bg-white text-slate-800 border border-slate-100 rounded-bl-sm'
                          }`}
                        >
                          {msg.content}
                        </div>
                        <div className={`flex flex-col text-[10px] text-slate-400 shrink-0 tabular-nums ${isMine ? 'items-end' : 'items-start'}`}>
                          {msg.isRead && <span className="text-[#4E358A] font-semibold">읽음</span>}
                          <span>{msg.timeLabel}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={scrollEndRef} />
            </div>

            {/* Quick Reply Chips + Message Input */}
            <div className="border-t border-slate-100 bg-white p-3 space-y-2.5">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {QUICK_REPLIES.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSend(chip)}
                    className="shrink-0 rounded-full border border-[#E5DDF5] bg-[#F8F6FC] px-3 py-1.5 text-xs font-semibold text-[#4E358A] hover:bg-[#EFEAFA] transition-colors whitespace-nowrap"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="메시지를 입력하세요..."
                  className="flex-1 min-h-[44px] rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-[#4E358A] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setDraft((prev) => `${prev} 😊`)}
                  aria-label="이모지 추가"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  <Smile className="h-5 w-5" />
                </button>
                <button
                  type="submit"
                  aria-label="메시지 전송"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#4E358A] hover:bg-[#3C2670] text-white transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </section>
        )}
      </div>

      {/* Reschedule Modal */}
      {rescheduleProposalId && activeRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">공강 직거래 시간/장소 변경</h3>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">희망 공강 시간</label>
              <select
                value={selectedNewSlot}
                onChange={(e) => setSelectedNewSlot(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800"
              >
                {FREE_PERIOD_SLOTS.map((s) => (
                  <option key={s.id} value={`오늘 (수) ${s.sub}`}>
                    {s.label} ({s.sub})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">캠퍼스 안심 거래존</label>
              <select
                value={selectedNewZone}
                onChange={(e) => setSelectedNewZone(e.target.value as CampusZoneId)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800"
              >
                {Object.values(CAMPUS_ZONES).map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleProposalId(null)}
                className="flex-1 min-h-[44px] rounded-2xl bg-slate-100 text-sm font-bold text-slate-700"
              >
                취소
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onConfirmProposal(
                    activeRoom.id,
                    rescheduleProposalId,
                    selectedNewSlot,
                    selectedNewZone,
                  );
                  setRescheduleProposalId(null);
                }}
                className="flex-1 min-h-[44px] rounded-2xl bg-[#4E358A] text-sm font-bold text-white"
              >
                변경 제안 보내기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Escrow Modal */}
      {escrowModalOpen && activeRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">인하 안심 에스크로 송금</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {activeRoom.partnerName}님과의 직거래 대금{' '}
              <strong className="font-bold text-slate-900 tabular-nums">
                {activeRoom.productPrice.toLocaleString()}원
              </strong>
              을 현장에서 물품 확인 및 &apos;구매확정&apos; 전까지 안전하게 보관합니다.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setEscrowModalOpen(false)}
                className="flex-1 min-h-[44px] rounded-2xl bg-slate-100 text-sm font-bold text-slate-700"
              >
                닫기
              </button>
              <button
                type="button"
                onClick={() => {
                  setEscrowSent(true);
                  setEscrowModalOpen(false);
                  void handleSend(
                    `안심 에스크로 ${activeRoom.productPrice.toLocaleString()}원 예치를 완료했습니다!`,
                  );
                }}
                className="flex-1 min-h-[44px] rounded-2xl bg-[#4E358A] text-sm font-bold text-white"
              >
                안심 예치하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Campus Directions Modal */}
      {directionsZone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900">
              {CAMPUS_ZONES[directionsZone]?.name} 길찾기
            </h3>
            <SafeImage
              src={IMG_CAMPUS_MAP}
              alt="캠퍼스 길찾기 지도"
              className="h-44 w-full rounded-2xl object-cover"
            />
            <p className="text-xs leading-relaxed text-slate-600">
              {CAMPUS_ZONES[directionsZone]?.coordinatesLabel} ·{' '}
              {CAMPUS_ZONES[directionsZone]?.securityNote}
            </p>
            <button
              type="button"
              onClick={() => setDirectionsZone(null)}
              className="w-full min-h-[44px] rounded-2xl bg-[#4E358A] text-sm font-bold text-white"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
