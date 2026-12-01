import {
  Camera,
  CheckCircle2,
  HelpCircle,
  Lock,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DEPARTMENTS } from '../data/seedData';
import type { Department, StudentProfile } from '../types/market';

interface OnboardingModalProps {
  isOpen: boolean;
  profile: StudentProfile;
  onClose: () => void;
  onCompleteVerification: (updated: Partial<StudentProfile>) => Promise<void>;
}

export function OnboardingModal({
  isOpen,
  profile,
  onClose,
  onCompleteVerification,
}: OnboardingModalProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'student_id'>('webmail');
  const [emailPrefix, setEmailPrefix] = useState(
    profile.email.split('@')[0] || '202411042',
  );
  const [nickname, setNickname] = useState(profile.nickname);
  const [department, setDepartment] = useState<Exclude<Department, '전체'>>(
    profile.department,
  );
  const [otpDigits, setOtpDigits] = useState<string[]>(['2', '0', '2', '6', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(168); // 02:48
  const [otpHint, setOtpHint] = useState<string | null>(
    '테스트용 인증번호: 202611 (자유롭게 입력 후 인증 완료를 눌러보세요)',
  );
  const [idUploadedName, setIdUploadedName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = () => {
    setSecondsLeft(180);
    setOtpDigits(['2', '0', '2', '6', '1', '1']);
    setOtpHint(`${emailPrefix}@itc.ac.kr로 인증번호 202611이 재전송되었습니다.`);
  };

  const handleComplete = async () => {
    setSubmitting(true);
    try {
      const yearPrefix = emailPrefix.slice(2, 4);
      const inferredYear = /^\d{2}$/.test(yearPrefix) ? `${yearPrefix}학번` : profile.studentYear;
      await onCompleteVerification({
        email: `${emailPrefix || '2024'}@itc.ac.kr`,
        nickname: nickname.trim() || profile.nickname,
        department,
        studentYear: inferredYear,
        isVerified: true,
        isStudentIdVerified: authTab === 'student_id' || profile.isStudentIdVerified,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-[#ECE8F6]">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 backdrop-blur-sm px-5 py-4 border-b border-slate-100">
          <div className="w-9" />
          <span className="text-base font-bold text-slate-900">인하공전 마켓</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-6">
          {/* Shield Icon */}
          <div className="mx-auto mb-5 relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAE2FA]">
            <ShieldCheck className="h-8 w-8 text-[#4E358A]" />
            <span className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#A81B24] text-white ring-2 ring-white">
              <Lock className="h-3 w-3" />
            </span>
          </div>

          <h2
            id="onboarding-title"
            className="text-center text-2xl font-extrabold leading-snug tracking-tight text-slate-900 text-balance"
          >
            100% 인하공전 학우 전용
            <br />
            안심 캠퍼스 마켓
          </h2>
          <p className="mt-2.5 text-center text-sm leading-relaxed text-slate-500">
            외부인과 사기꾼 없는 안전한 캠퍼스 직거래를 위해
            <br />
            최초 1회 학생 인증이 필요합니다.
          </p>

          {/* Trust Banner */}
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#F3EFFB] px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs">
              <ShieldCheck className="h-5 w-5 text-[#4E358A]" />
            </div>
            <p className="text-xs leading-relaxed text-slate-700">
              이미 <strong className="font-bold text-[#4E358A] tabular-nums">7,650명</strong>의 인하공전 학우(
              <strong className="font-bold text-[#4E358A] tabular-nums">90.8%</strong>)가
              인증을 완료하고 안전하게 거래 중입니다.
            </p>
          </div>

          {/* Auth Method Segmented Tab */}
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setAuthTab('webmail')}
              className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                authTab === 'webmail'
                  ? 'bg-white text-[#4E358A] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              웹메일 인증 (@itc.ac.kr)
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('student_id')}
              className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                authTab === 'student_id'
                  ? 'bg-white text-[#4E358A] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              모바일 학생증 캡처 인증
            </button>
          </div>

          {authTab === 'webmail' ? (
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <span>인하공전 웹메일 계정</span>
                  <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:border-[#4E358A] focus-within:ring-2 focus-within:ring-[#4E358A]/15">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={emailPrefix}
                    onChange={(e) => setEmailPrefix(e.target.value)}
                    placeholder="학번 또는 웹메일 아이디"
                    className="ml-2.5 w-full bg-transparent text-sm font-medium text-slate-900 outline-none"
                  />
                  <span className="shrink-0 rounded-lg bg-[#F3EFFB] px-2.5 py-1 text-xs font-semibold text-[#4E358A]">
                    @itc.ac.kr
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResendOtp}
                className="w-full min-h-[44px] rounded-xl bg-[#D6CBEF] hover:bg-[#C6B6EA] text-sm font-semibold text-[#4E358A] transition-colors"
              >
                인증번호 재전송
              </button>

              {/* 6-digit OTP box */}
              <div className="rounded-2xl bg-[#F8F6FC] p-4 border border-[#ECE6F7]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">인증번호 6자리</span>
                  <span className="flex items-center gap-1.5 text-slate-500">
                    남은 시간
                    <span className="rounded-md bg-[#FDECEC] px-2 py-0.5 font-mono text-xs font-bold text-[#A81B24] tabular-nums">
                      {mins}:{secs}
                    </span>
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-6 gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`인증번호 ${idx + 1}번째 자리`}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white text-center font-mono text-lg font-bold text-[#4E358A] shadow-2xs outline-none focus:border-[#4E358A] focus:ring-2 focus:ring-[#4E358A]/20 tabular-nums"
                    />
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>웹메일 수신함 또는 스팸메일함을 확인해주세요.</span>
                  <button
                    type="button"
                    onClick={() => setShowHelp((v) => !v)}
                    className="font-semibold text-slate-700 underline underline-offset-2 shrink-0 ml-2"
                  >
                    도움말
                  </button>
                </div>

                {otpHint && (
                  <p className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#4E358A]">
                    {otpHint}
                  </p>
                )}

                {showHelp && (
                  <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                    인하공전 종합정보시스템과 연동된 `@itc.ac.kr` 메일로 발송됩니다. 위 인증번호 재전송을 누르면 테스트 코드가 자동 입력됩니다.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border-2 border-dashed border-[#D3C6EF] bg-[#F8F6FC] p-5 text-center">
                <Camera className="mx-auto h-8 w-8 text-[#4E358A]" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  인하공전 모바일 학생증 스크린샷 업로드
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  학번, 이름, 학과가 보이도록 캡처 이미지를 등록해주세요.
                </p>
                <label className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#4E358A] border border-[#D8CDF2] hover:bg-[#F3EFFB] transition-colors">
                  <span>이미지 선택하기</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setIdUploadedName(f.name);
                    }}
                  />
                </label>
                {idUploadedName && (
                  <p className="mt-2.5 flex items-center justify-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{idUploadedName} 인식 완료</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">학과</label>
                  <select
                    value={department}
                    onChange={(e) =>
                      setDepartment(e.target.value as Exclude<Department, '전체'>)
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none focus:border-[#4E358A]"
                  >
                    {DEPARTMENTS.filter((d) => d !== '전체').map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">닉네임</label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none focus:border-[#4E358A]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Primary Submit CTA */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleComplete}
            className="mt-6 flex w-full min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-[#4E358A] hover:bg-[#3C2670] text-sm font-bold text-white shadow-md shadow-[#4E358A]/20 transition-all active:scale-[0.99] disabled:opacity-60"
          >
            <span>{submitting ? '인증 저장 중...' : '인증 완료하고 캠퍼스 마켓 시작하기'}</span>
            <span aria-hidden="true">→</span>
          </button>

          <p className="mt-3.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400">
            <Lock className="h-3 w-3 shrink-0" />
            <span>입력하신 학생 정보는 안전하게 암호화되며 외부에 유출되지 않습니다.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
