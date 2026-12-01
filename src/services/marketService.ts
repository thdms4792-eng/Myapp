import {
  CAMPUS_ZONES,
  DEFAULT_STUDENT_PROFILE,
  IMG_AVATAR,
  SEED_CHAT_MESSAGES,
  SEED_CHAT_ROOMS,
  SEED_PRODUCTS,
} from '../data/seedData';
import { supabase } from '../lib/supabase';
import type {
  CampusZoneId,
  ChatMessage,
  ChatRoom,
  MeetupProposal,
  Product,
  StudentProfile,
} from '../types/market';

const STORAGE_KEYS = {
  profile: 'inhatc_profile_v1',
  products: 'inhatc_products_v1',
  wishlists: 'inhatc_wishlists_v1',
  rooms: 'inhatc_chat_rooms_v1',
  messages: 'inhatc_chat_messages_v1',
};

export interface SupabaseSyncStatus {
  connected: boolean;
  hasSchema: boolean;
  message: string;
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota failures
  }
}

function mapProductFromRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    sellerId: String(row.seller_id ?? 'student_kim_inha'),
    sellerName: String(row.seller_name ?? '인하학우'),
    sellerDepartment: (row.seller_department as Product['sellerDepartment']) ?? '항공기계과',
    sellerYear: String(row.seller_year ?? '23학번'),
    sellerGpa: Number(row.seller_gpa ?? 4.45),
    sellerGrade: String(row.seller_grade ?? 'A+'),
    sellerAvatar: String(row.seller_avatar ?? IMG_AVATAR),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    category: (row.category as Product['category']) ?? '전공서적',
    departmentTag: (row.department_tag as Product['departmentTag']) ?? '항공기계과',
    price: Number(row.price ?? 0),
    originalPrice: row.original_price ? Number(row.original_price) : undefined,
    discountPercent: row.discount_percent ? Number(row.discount_percent) : undefined,
    isTimeDeal: Boolean(row.is_time_deal),
    timeDealMinutesLeft: row.time_deal_minutes_left ? Number(row.time_deal_minutes_left) : undefined,
    allowPriceOffer: Boolean(row.allow_price_offer ?? true),
    conditionLabel: String(row.condition_label ?? '상태: 최상'),
    imageUrls: Array.isArray(row.image_urls) ? (row.image_urls as string[]) : [],
    preferredZoneIds: Array.isArray(row.preferred_zone_ids)
      ? (row.preferred_zone_ids as CampusZoneId[])
      : ['building7'],
    preferredTimeSlots: Array.isArray(row.preferred_time_slots)
      ? (row.preferred_time_slots as string[])
      : [],
    likesCount: Number(row.likes_count ?? 0),
    chatsCount: Number(row.chats_count ?? 0),
    status: (row.status as Product['status']) ?? 'selling',
    createdAt: String(row.created_at ?? new Date().toISOString()),
    relativeTime: '방금 전',
  };
}

export async function checkSupabaseConnection(): Promise<SupabaseSyncStatus> {
  try {
    const { error } = await supabase.from('products').select('id').limit(1);
    if (!error) {
      return {
        connected: true,
        hasSchema: true,
        message: 'Supabase 실시간 데이터베이스와 정상 연결되어 있습니다.',
      };
    }
    const code = (error as { code?: string }).code;
    if (code === '42P01' || error.message.includes('does not exist') || error.message.includes('schema cache')) {
      return {
        connected: true,
        hasSchema: false,
        message: 'Supabase 프로젝트에 연결되었으나 아직 마켓 테이블이 생성되지 않았습니다. (로컬 동기화 모드 자동 가동 중)',
      };
    }
    return {
      connected: true,
      hasSchema: false,
      message: `Supabase 연결 확인됨 (${error.message}). 로컬 동기화 모드로 원활하게 작동합니다.`,
    };
  } catch {
    return {
      connected: false,
      hasSchema: false,
      message: '오프라인 또는 네트워크 제한 상태로 로컬 동기화 모드로 작동합니다.',
    };
  }
}

export async function fetchStudentProfile(): Promise<StudentProfile> {
  const localProfile = readLocal<StudentProfile>(STORAGE_KEYS.profile, DEFAULT_STUDENT_PROFILE);
  try {
    const { data, error } = await supabase
      .from('student_profiles')
      .select('*')
      .eq('id', localProfile.id)
      .maybeSingle();

    if (!error && data) {
      const merged: StudentProfile = {
        ...localProfile,
        email: data.email ?? localProfile.email,
        nickname: data.nickname ?? localProfile.nickname,
        department: data.department ?? localProfile.department,
        studentYear: data.student_year ?? localProfile.studentYear,
        isVerified: Boolean(data.is_verified ?? true),
        isStudentIdVerified: Boolean(data.is_student_id_verified ?? true),
        mannerGpa: Number(data.manner_gpa ?? localProfile.mannerGpa),
        mannerGrade: data.manner_grade ?? localProfile.mannerGrade,
        totalTrades: Number(data.total_trades ?? localProfile.totalTrades),
      };
      writeLocal(STORAGE_KEYS.profile, merged);
      return merged;
    }
  } catch {
    // fallback to local
  }
  return localProfile;
}

export async function saveStudentProfile(profile: StudentProfile): Promise<StudentProfile> {
  writeLocal(STORAGE_KEYS.profile, profile);
  try {
    await supabase.from('student_profiles').upsert({
      id: profile.id,
      email: profile.email,
      nickname: profile.nickname,
      department: profile.department,
      student_year: profile.studentYear,
      avatar_url: profile.avatarUrl,
      is_verified: profile.isVerified,
      is_student_id_verified: profile.isStudentIdVerified,
      manner_gpa: profile.mannerGpa,
      manner_grade: profile.mannerGrade,
      total_trades: profile.totalTrades,
    });
  } catch {
    // local storage already saved
  }
  return profile;
}

export async function fetchProducts(): Promise<Product[]> {
  const localProducts = readLocal<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS);
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      const mapped = data.map((r) => mapProductFromRow(r as Record<string, unknown>));
      // Merge seed items that might not be in remote DB yet so feed stays rich
      const remoteIds = new Set(mapped.map((p) => p.id));
      const merged = [...mapped, ...SEED_PRODUCTS.filter((sp) => !remoteIds.has(sp.id))];
      writeLocal(STORAGE_KEYS.products, merged);
      return merged;
    }
  } catch {
    // fallback
  }
  return localProducts;
}

export async function createProduct(product: Product): Promise<Product> {
  const current = readLocal<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS);
  const updated = [product, ...current];
  writeLocal(STORAGE_KEYS.products, updated);

  try {
    await supabase.from('products').insert({
      id: product.id,
      seller_id: product.sellerId,
      seller_name: product.sellerName,
      seller_department: product.sellerDepartment,
      seller_year: product.sellerYear,
      seller_gpa: product.sellerGpa,
      seller_grade: product.sellerGrade,
      seller_avatar: product.sellerAvatar,
      title: product.title,
      description: product.description,
      category: product.category,
      department_tag: product.departmentTag,
      price: product.price,
      original_price: product.originalPrice ?? null,
      discount_percent: product.discountPercent ?? null,
      is_time_deal: Boolean(product.isTimeDeal),
      time_deal_minutes_left: product.timeDealMinutesLeft ?? null,
      allow_price_offer: product.allowPriceOffer,
      condition_label: product.conditionLabel,
      image_urls: product.imageUrls,
      preferred_zone_ids: product.preferredZoneIds,
      preferred_time_slots: product.preferredTimeSlots,
      likes_count: product.likesCount,
      chats_count: product.chatsCount,
      status: product.status,
      created_at: product.createdAt,
    });
  } catch {
    // saved locally
  }
  return product;
}

export async function fetchWishlistIds(studentId: string): Promise<string[]> {
  const localIds = readLocal<string[]>(STORAGE_KEYS.wishlists, ['prod_calculus_9th', 'prod_aviation_uniform']);
  try {
    const { data, error } = await supabase
      .from('wishlists')
      .select('product_id')
      .eq('student_id', studentId);

    if (!error && data && data.length > 0) {
      const ids = data.map((row) => String(row.product_id));
      writeLocal(STORAGE_KEYS.wishlists, ids);
      return ids;
    }
  } catch {
    // fallback
  }
  return localIds;
}

export async function toggleWishlistItem(
  studentId: string,
  productId: string,
  currentlyLiked: boolean,
): Promise<string[]> {
  const current = readLocal<string[]>(STORAGE_KEYS.wishlists, ['prod_calculus_9th', 'prod_aviation_uniform']);
  const next = currentlyLiked
    ? current.filter((id) => id !== productId)
    : Array.from(new Set([...current, productId]));
  writeLocal(STORAGE_KEYS.wishlists, next);

  // Also update product likes count locally
  const products = readLocal<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS);
  const nextProducts = products.map((p) =>
    p.id === productId
      ? { ...p, likesCount: Math.max(0, p.likesCount + (currentlyLiked ? -1 : 1)) }
      : p,
  );
  writeLocal(STORAGE_KEYS.products, nextProducts);

  try {
    if (currentlyLiked) {
      await supabase
        .from('wishlists')
        .delete()
        .eq('student_id', studentId)
        .eq('product_id', productId);
    } else {
      await supabase.from('wishlists').upsert({
        id: `${studentId}_${productId}`,
        student_id: studentId,
        product_id: productId,
      });
    }
  } catch {
    // saved locally
  }
  return next;
}

export async function fetchChatRooms(): Promise<ChatRoom[]> {
  const localRooms = readLocal<ChatRoom[]>(STORAGE_KEYS.rooms, SEED_CHAT_ROOMS);
  try {
    const { data, error } = await supabase
      .from('chat_rooms')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      const mapped: ChatRoom[] = data.map((r) => ({
        id: String(r.id),
        productId: String(r.product_id),
        productTitle: String(r.product_title),
        productPrice: Number(r.product_price),
        productImage: String(r.product_image ?? ''),
        productStatus: (r.product_status as ChatRoom['productStatus']) ?? 'selling',
        partnerId: String(r.partner_id),
        partnerName: String(r.partner_name),
        partnerDepartment: String(r.partner_department),
        partnerYear: String(r.partner_year),
        partnerAvatar: String(r.partner_avatar ?? IMG_AVATAR),
        partnerVerified: true,
        lastMessage: String(r.last_message ?? ''),
        lastMessageTime: '방금 전',
        unreadCount: 0,
        preferredZoneId: (r.preferred_zone_id as CampusZoneId) ?? 'building7',
      }));
      const remoteIds = new Set(mapped.map((m) => m.id));
      const merged = [...mapped, ...localRooms.filter((lr) => !remoteIds.has(lr.id))];
      writeLocal(STORAGE_KEYS.rooms, merged);
      return merged;
    }
  } catch {
    // fallback
  }
  return localRooms;
}

export async function ensureChatRoomForProduct(
  product: Product,
  zoneId: CampusZoneId,
): Promise<ChatRoom> {
  const rooms = readLocal<ChatRoom[]>(STORAGE_KEYS.rooms, SEED_CHAT_ROOMS);
  const existing = rooms.find((r) => r.productId === product.id);
  if (existing) return existing;

  const newRoom: ChatRoom = {
    id: `room_${product.id}`,
    productId: product.id,
    productTitle: product.title,
    productPrice: product.price,
    productImage: product.imageUrls[0] ?? '',
    productStatus: product.status,
    partnerId: product.sellerId,
    partnerName: product.sellerName,
    partnerDepartment: product.sellerDepartment,
    partnerYear: product.sellerYear,
    partnerAvatar: product.sellerAvatar,
    partnerVerified: true,
    lastMessage: `${CAMPUS_ZONES[zoneId]?.shortName ?? '7호관 로비'} 직거래 문의가 시작되었습니다.`,
    lastMessageTime: '방금 전',
    unreadCount: 0,
    preferredZoneId: zoneId,
  };

  const nextRooms = [newRoom, ...rooms];
  writeLocal(STORAGE_KEYS.rooms, nextRooms);

  const allMessages = readLocal<Record<string, ChatMessage[]>>(STORAGE_KEYS.messages, SEED_CHAT_MESSAGES);
  if (!allMessages[newRoom.id]) {
    allMessages[newRoom.id] = [
      {
        id: `msg_init_${Date.now()}`,
        roomId: newRoom.id,
        senderId: 'system',
        senderName: '인하공전 마켓',
        content: `${product.sellerName}님과의 캠퍼스 1:1 채팅방이 열렸습니다.`,
        messageType: 'system',
        isRead: true,
        createdAt: new Date().toISOString(),
        timeLabel: '방금 전',
      },
    ];
    writeLocal(STORAGE_KEYS.messages, allMessages);
  }

  try {
    await supabase.from('chat_rooms').upsert({
      id: newRoom.id,
      product_id: newRoom.productId,
      product_title: newRoom.productTitle,
      product_price: newRoom.productPrice,
      product_image: newRoom.productImage,
      product_status: newRoom.productStatus,
      partner_id: newRoom.partnerId,
      partner_name: newRoom.partnerName,
      partner_department: newRoom.partnerDepartment,
      partner_year: newRoom.partnerYear,
      partner_avatar: newRoom.partnerAvatar,
      last_message: newRoom.lastMessage,
      preferred_zone_id: newRoom.preferredZoneId,
    });
  } catch {
    // saved locally
  }

  return newRoom;
}

export async function fetchMessagesForRoom(roomId: string): Promise<ChatMessage[]> {
  const allLocal = readLocal<Record<string, ChatMessage[]>>(STORAGE_KEYS.messages, SEED_CHAT_MESSAGES);
  const localList = allLocal[roomId] ?? [];
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });

    if (!error && data && data.length > 0) {
      const mapped: ChatMessage[] = data.map((row) => ({
        id: String(row.id),
        roomId: String(row.room_id),
        senderId: String(row.sender_id),
        senderName: String(row.sender_name),
        senderDepartment: row.sender_department ? String(row.sender_department) : undefined,
        content: String(row.content),
        messageType: (row.message_type as ChatMessage['messageType']) ?? 'text',
        proposal: (row.proposal as MeetupProposal) ?? undefined,
        isRead: Boolean(row.is_read ?? true),
        createdAt: String(row.created_at),
        timeLabel: new Date(String(row.created_at)).toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }));
      allLocal[roomId] = mapped;
      writeLocal(STORAGE_KEYS.messages, allLocal);
      return mapped;
    }
  } catch {
    // fallback
  }
  return localList;
}

export async function sendChatMessage(message: ChatMessage): Promise<ChatMessage> {
  const allLocal = readLocal<Record<string, ChatMessage[]>>(STORAGE_KEYS.messages, SEED_CHAT_MESSAGES);
  const list = allLocal[message.roomId] ?? [];
  allLocal[message.roomId] = [...list, message];
  writeLocal(STORAGE_KEYS.messages, allLocal);

  // Update room preview
  const rooms = readLocal<ChatRoom[]>(STORAGE_KEYS.rooms, SEED_CHAT_ROOMS);
  const updatedRooms = rooms.map((r) =>
    r.id === message.roomId
      ? { ...r, lastMessage: message.content, lastMessageTime: message.timeLabel, unreadCount: 0 }
      : r,
  );
  writeLocal(STORAGE_KEYS.rooms, updatedRooms);

  try {
    await supabase.from('chat_messages').insert({
      id: message.id,
      room_id: message.roomId,
      sender_id: message.senderId,
      sender_name: message.senderName,
      sender_department: message.senderDepartment ?? null,
      content: message.content,
      message_type: message.messageType,
      proposal: message.proposal ?? null,
      is_read: message.isRead,
      created_at: message.createdAt,
    });
  } catch {
    // saved locally
  }
  return message;
}

export async function confirmMeetupProposal(
  roomId: string,
  proposalId: string,
  updatedSlot?: string,
  updatedZoneId?: CampusZoneId,
): Promise<ChatMessage[]> {
  const allLocal = readLocal<Record<string, ChatMessage[]>>(STORAGE_KEYS.messages, SEED_CHAT_MESSAGES);
  const list = allLocal[roomId] ?? [];
  const checkinCode = `INHA-${Math.floor(1000 + Math.random() * 9000)}`;

  let confirmedProposal: MeetupProposal | undefined;

  const updatedList = list.map((msg) => {
    if (msg.messageType === 'proposal' && msg.proposal?.id === proposalId) {
      const nextZone = updatedZoneId ?? msg.proposal.zoneId;
      const nextProposal: MeetupProposal = {
        ...msg.proposal,
        timeSlotLabel: updatedSlot ?? msg.proposal.timeSlotLabel,
        zoneId: nextZone,
        zoneDetail: CAMPUS_ZONES[nextZone]?.coordinatesLabel ?? msg.proposal.zoneDetail,
        status: updatedSlot ? 'rescheduled' : 'confirmed',
        checkinCode: updatedSlot ? undefined : checkinCode,
      };
      confirmedProposal = nextProposal;
      return { ...msg, proposal: nextProposal };
    }
    return msg;
  });

  const systemMsg: ChatMessage = {
    id: `msg_sys_${Date.now()}`,
    roomId,
    senderId: 'system',
    senderName: '인하공전 마켓',
    content: updatedSlot
      ? `공강 직거래 시간 변경 요청을 보냈습니다 (${updatedSlot}).`
      : `공강 직거래 약속이 확정되었습니다! 안전 거래 체크인 코드: ${checkinCode}`,
    messageType: 'system',
    isRead: true,
    createdAt: new Date().toISOString(),
    timeLabel: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
  };

  const finalList = [...updatedList, systemMsg];
  allLocal[roomId] = finalList;
  writeLocal(STORAGE_KEYS.messages, allLocal);

  if (confirmedProposal && !updatedSlot) {
    try {
      await supabase.from('meetup_reservations').upsert({
        id: confirmedProposal.id,
        room_id: roomId,
        product_id: confirmedProposal.productId,
        time_slot_label: confirmedProposal.timeSlotLabel,
        zone_id: confirmedProposal.zoneId,
        zone_detail: confirmedProposal.zoneDetail,
        deposit_amount: confirmedProposal.depositAmount,
        status: 'confirmed',
        checkin_code: checkinCode,
      });
    } catch {
      // saved locally
    }
  }

  return finalList;
}

export function subscribeToRoomMessages(
  roomId: string,
  onNewMessage: (msg: ChatMessage) => void,
): () => void {
  const channel = supabase
    .channel(`room_messages_${roomId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${roomId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown>;
        const msg: ChatMessage = {
          id: String(row.id),
          roomId: String(row.room_id),
          senderId: String(row.sender_id),
          senderName: String(row.sender_name),
          senderDepartment: row.sender_department ? String(row.sender_department) : undefined,
          content: String(row.content),
          messageType: (row.message_type as ChatMessage['messageType']) ?? 'text',
          proposal: (row.proposal as MeetupProposal) ?? undefined,
          isRead: Boolean(row.is_read ?? true),
          createdAt: String(row.created_at ?? new Date().toISOString()),
          timeLabel: new Date(String(row.created_at ?? new Date().toISOString())).toLocaleTimeString(
            'ko-KR',
            { hour: '2-digit', minute: '2-digit' },
          ),
        };
        onNewMessage(msg);
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
