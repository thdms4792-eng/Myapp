import {
  GraduationCap,
  Home,
  MessageSquare,
  Plus,
  PlusCircle,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ChatView } from './components/ChatView';
import { CreateListingModal } from './components/CreateListingModal';
import { HomeFeedView } from './components/HomeFeedView';
import { OnboardingModal } from './components/OnboardingModal';
import { ProductDetailView } from './components/ProductDetailView';
import { ProfileView } from './components/ProfileView';
import {
  CAMPUS_ZONES,
  DEFAULT_STUDENT_PROFILE,
  SEED_CHAT_MESSAGES,
  SEED_CHAT_ROOMS,
  SEED_PRODUCTS,
} from './data/seedData';
import {
  checkSupabaseConnection,
  confirmMeetupProposal,
  createProduct,
  ensureChatRoomForProduct,
  fetchChatRooms,
  fetchMessagesForRoom,
  fetchProducts,
  fetchStudentProfile,
  fetchWishlistIds,
  saveStudentProfile,
  sendChatMessage,
  subscribeToRoomMessages,
  toggleWishlistItem,
  type SupabaseSyncStatus,
} from './services/marketService';
import type {
  AppTab,
  CampusZoneId,
  Category,
  ChatMessage,
  ChatRoom,
  Department,
  Product,
  StudentProfile,
} from './types/market';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<Department>('전체');
  const [selectedCategory, setSelectedCategory] = useState<Category>('전체');

  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_STUDENT_PROFILE);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [wishlistIds, setWishlistIds] = useState<string[]>([
    'prod_calculus_9th',
    'prod_aviation_uniform',
  ]);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(SEED_CHAT_ROOMS);
  const [activeRoomId, setActiveRoomId] = useState<string>(SEED_CHAT_ROOMS[0].id);
  const [roomMessages, setRoomMessages] = useState<ChatMessage[]>(
    SEED_CHAT_MESSAGES[SEED_CHAT_ROOMS[0].id] ?? [],
  );

  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseSyncStatus>({
    connected: true,
    hasSchema: false,
    message: 'Supabase 연결 확인 중...',
  });

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Initial load from Supabase + local cache
  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      const [status, loadedProfile, loadedProducts, loadedRooms] = await Promise.all([
        checkSupabaseConnection(),
        fetchStudentProfile(),
        fetchProducts(),
        fetchChatRooms(),
      ]);
      if (!mounted) return;
      setSupabaseStatus(status);
      setProfile(loadedProfile);
      setProducts(loadedProducts);
      if (loadedRooms.length > 0) {
        setChatRooms(loadedRooms);
        setActiveRoomId(loadedRooms[0].id);
      }
      const loadedWishlist = await fetchWishlistIds(loadedProfile.id);
      if (mounted) setWishlistIds(loadedWishlist);
    }
    void bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  // Load messages + subscribe to Supabase Realtime for active chat room
  useEffect(() => {
    if (!activeRoomId) return;
    let mounted = true;

    void fetchMessagesForRoom(activeRoomId).then((msgs) => {
      if (mounted) setRoomMessages(msgs);
    });

    const unsubscribe = subscribeToRoomMessages(activeRoomId, (incoming) => {
      setRoomMessages((prev) => {
        if (prev.some((m) => m.id === incoming.id)) return prev;
        return [...prev, incoming];
      });
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [activeRoomId]);

  const handleToggleWishlist = async (productId: string) => {
    const currentlyLiked = wishlistIds.includes(productId);
    const nextIds = await toggleWishlistItem(profile.id, productId, currentlyLiked);
    setWishlistIds(nextIds);
    notify(currentlyLiked ? '찜 목록에서 해제했습니다.' : '찜 목록에 추가했습니다.');
  };

  const handleCreateProduct = async (newProduct: Product) => {
    await createProduct(newProduct);
    setProducts((prev) => [newProduct, ...prev]);
    setSelectedProduct(null);
    setActiveTab('home');
    notify('캠퍼스 장터에 물품이 등록되었습니다!');
  };

  const handleCompleteVerification = async (updated: Partial<StudentProfile>) => {
    const nextProfile: StudentProfile = { ...profile, ...updated };
    await saveStudentProfile(nextProfile);
    setProfile(nextProfile);
    notify(`${nextProfile.email} 학생 인증이 완료되었습니다!`);
  };

  const handleStartChat = async (product: Product, zoneId: CampusZoneId) => {
    const room = await ensureChatRoomForProduct(product, zoneId);
    setChatRooms((prev) => {
      const exists = prev.some((r) => r.id === room.id);
      return exists ? prev : [room, ...prev];
    });
    setActiveRoomId(room.id);
    const msgs = await fetchMessagesForRoom(room.id);
    setRoomMessages(msgs);
    setSelectedProduct(null);
    setActiveTab('chat');
  };

  const handleReserveMeetup = async (
    product: Product,
    zoneId: CampusZoneId,
    timeSlotLabel: string,
  ) => {
    const room = await ensureChatRoomForProduct(product, zoneId);
    const zone = CAMPUS_ZONES[zoneId] ?? CAMPUS_ZONES.building7;

    const proposalMsg: ChatMessage = {
      id: `msg_prop_${Date.now()}`,
      roomId: room.id,
      senderId: profile.id,
      senderName: profile.nickname,
      senderDepartment: `${profile.department} ${profile.studentYear}`,
      content: '공강 시간 직거래 약속 제안',
      messageType: 'proposal',
      proposal: {
        id: `prop_${Date.now()}`,
        roomId: room.id,
        productId: product.id,
        timeSlotLabel,
        durationLabel: '15분 소요',
        zoneId,
        zoneDetail: zone.coordinatesLabel,
        depositAmount: 3000,
        status: 'pending',
      },
      isRead: true,
      createdAt: new Date().toISOString(),
      timeLabel: new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    await sendChatMessage(proposalMsg);
    setChatRooms((prev) => {
      const exists = prev.some((r) => r.id === room.id);
      return exists ? prev : [room, ...prev];
    });
    setActiveRoomId(room.id);
    const msgs = await fetchMessagesForRoom(room.id);
    setRoomMessages(msgs);
    setSelectedProduct(null);
    setActiveTab('chat');
    notify(`${zone.shortName} 공강 직거래 약속 제안을 보냈습니다.`);
  };

  const handleSendMessage = async (roomId: string, content: string) => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      roomId,
      senderId: profile.id,
      senderName: profile.nickname,
      senderDepartment: `${profile.department} ${profile.studentYear}`,
      content,
      messageType: 'text',
      isRead: true,
      createdAt: new Date().toISOString(),
      timeLabel: new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    const saved = await sendChatMessage(newMsg);
    setRoomMessages((prev) => [...prev, saved]);
    setChatRooms((prev) =>
      prev.map((r) =>
        r.id === roomId ? { ...r, lastMessage: content, lastMessageTime: saved.timeLabel } : r,
      ),
    );
  };

  const handleConfirmProposal = async (
    roomId: string,
    proposalId: string,
    newSlot?: string,
    newZoneId?: CampusZoneId,
  ) => {
    const updatedMessages = await confirmMeetupProposal(
      roomId,
      proposalId,
      newSlot,
      newZoneId,
    );
    setRoomMessages(updatedMessages);
    notify(
      newSlot
        ? '공강 직거래 시간 변경 요청을 전송했습니다.'
        : '공강 직거래 약속이 확정되었습니다! 체크인 코드가 발급되었습니다.',
    );
  };

  const handleOpenProductById = (productId: string) => {
    const found = products.find((p) => p.id === productId);
    if (found) {
      setSelectedProduct(found);
    }
  };

  const handleNavClick = (tab: AppTab) => {
    if (tab === 'create') {
      setIsCreateOpen(true);
      return;
    }
    setSelectedProduct(null);
    if (tab === 'departments' && selectedDepartment === '전체') {
      setSelectedDepartment('항공기계과');
    }
    if (tab === 'home') {
      setSelectedDepartment('전체');
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-slate-900">
      {/* Desktop Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="hidden md:block sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-lg font-extrabold tracking-tight text-[#4E358A] whitespace-nowrap shrink-0"
          >
            인하공전 마켓
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="flex items-center gap-7 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'home' && !selectedProduct
                  ? 'text-[#4E358A] underline underline-offset-8 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              캠퍼스 장터
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('departments')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'departments' && !selectedProduct
                  ? 'text-[#4E358A] underline underline-offset-8 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              학과별
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('chat')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'chat' && !selectedProduct
                  ? 'text-[#4E358A] underline underline-offset-8 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              1:1 채팅
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'profile' && !selectedProduct
                  ? 'text-[#4E358A] underline underline-offset-8 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              내 정보
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#4E358A] hover:bg-[#3C2670] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>물품 등록</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2 sm:pt-6">
        {selectedProduct ? (
          <ProductDetailView
            product={selectedProduct}
            isLiked={wishlistIds.includes(selectedProduct.id)}
            onBack={() => setSelectedProduct(null)}
            onToggleWishlist={handleToggleWishlist}
            onStartChat={handleStartChat}
            onReserveMeetup={handleReserveMeetup}
          />
        ) : activeTab === 'chat' ? (
          <ChatView
            rooms={chatRooms}
            activeRoomId={activeRoomId}
            messages={roomMessages}
            currentUser={profile}
            onSelectRoom={setActiveRoomId}
            onSendMessage={handleSendMessage}
            onConfirmProposal={handleConfirmProposal}
            onOpenProductById={handleOpenProductById}
          />
        ) : activeTab === 'profile' ? (
          <ProfileView
            profile={profile}
            products={products}
            wishlistIds={wishlistIds}
            supabaseStatus={supabaseStatus}
            onSelectProduct={setSelectedProduct}
            onUpdateProfile={handleCompleteVerification}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
          />
        ) : (
          <HomeFeedView
            products={products}
            wishlistIds={wishlistIds}
            selectedDepartment={selectedDepartment}
            onSelectDepartment={setSelectedDepartment}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={setSelectedProduct}
            onToggleWishlist={handleToggleWishlist}
            onOpenCreateListing={() => setIsCreateOpen(true)}
            onOpenVerification={() => setIsOnboardingOpen(true)}
            isVerified={profile.isVerified}
            departmentFocusMode={activeTab === 'departments'}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      {!selectedProduct && (
        <nav
          aria-label="하단 내비게이션"
          className="md:hidden fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md"
        >
          <div className="grid grid-cols-5 h-16 items-center">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                activeTab === 'home' ? 'text-[#4E358A]' : 'text-slate-500'
              }`}
            >
              <Home className="h-5 w-5" />
              <span>홈</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('departments')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                activeTab === 'departments' ? 'text-[#4E358A]' : 'text-slate-500'
              }`}
            >
              <GraduationCap className="h-5 w-5" />
              <span>학과별</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('create')}
              className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-slate-600"
            >
              <PlusCircle className="h-5 w-5" />
              <span>글쓰기</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('chat')}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                activeTab === 'chat' ? 'text-[#4E358A]' : 'text-slate-500'
              }`}
            >
              <MessageSquare className="h-5 w-5" />
              <span>채팅</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                activeTab === 'profile' ? 'text-[#4E358A]' : 'text-slate-500'
              }`}
            >
              <User className="h-5 w-5" />
              <span>내정보</span>
            </button>
          </div>
        </nav>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-xl whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* Modals */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        profile={profile}
        onClose={() => setIsOnboardingOpen(false)}
        onCompleteVerification={handleCompleteVerification}
      />

      <CreateListingModal
        isOpen={isCreateOpen}
        profile={profile}
        onClose={() => setIsCreateOpen(false)}
        onCreateProduct={handleCreateProduct}
      />
    </div>
  );
}
