export type Department =
  | '전체'
  | '항공운항과'
  | '항공기계과'
  | '컴퓨터정보과'
  | '디지털마케팅과'
  | '건축과'
  | '화공환경과';

export type Category =
  | '전체'
  | '전공서적'
  | '실습기구'
  | '원룸/자취'
  | '과잠/굿즈';

export type CampusZoneId =
  | 'building7'
  | 'library'
  | 'student_hall'
  | 'main_gate'
  | 'back_gate';

export interface CampusZone {
  id: CampusZoneId;
  name: string;
  shortName: string;
  sublabel: string;
  securityNote: string;
  coordinatesLabel: string;
}

export interface StudentProfile {
  id: string;
  email: string;
  nickname: string;
  department: Exclude<Department, '전체'>;
  studentYear: string; // e.g., '23학번'
  avatarUrl: string;
  isVerified: boolean;
  isStudentIdVerified: boolean;
  mannerGpa: number; // e.g., 4.45
  mannerGrade: string; // e.g., 'A+'
  mannerPercentile: string; // e.g., '상위 1%'
  totalTrades: number;
  retradeRate: number;
  avgResponseMinutes: number;
  reviewKeywords: { label: string; count: number }[];
}

export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerDepartment: Exclude<Department, '전체'>;
  sellerYear: string;
  sellerGpa: number;
  sellerGrade: string;
  sellerAvatar: string;
  title: string;
  description: string;
  category: Exclude<Category, '전체'>;
  departmentTag: Exclude<Department, '전체'>;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  isTimeDeal?: boolean;
  timeDealMinutesLeft?: number;
  allowPriceOffer: boolean;
  conditionLabel: string;
  imageUrls: string[];
  preferredZoneIds: CampusZoneId[];
  preferredTimeSlots: string[];
  likesCount: number;
  chatsCount: number;
  status: 'selling' | 'reserved' | 'sold';
  createdAt: string;
  relativeTime: string;
}

export interface MeetupProposal {
  id: string;
  roomId: string;
  productId: string;
  timeSlotLabel: string;
  durationLabel: string;
  zoneId: CampusZoneId;
  zoneDetail: string;
  depositAmount: number;
  status: 'pending' | 'confirmed' | 'rescheduled' | 'completed';
  checkinCode?: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderDepartment?: string;
  content: string;
  messageType: 'text' | 'proposal' | 'system';
  proposal?: MeetupProposal;
  isRead: boolean;
  createdAt: string;
  timeLabel: string;
}

export interface ChatRoom {
  id: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  productImage: string;
  productStatus: 'selling' | 'reserved' | 'sold';
  partnerId: string;
  partnerName: string;
  partnerDepartment: string;
  partnerYear: string;
  partnerAvatar: string;
  partnerVerified: boolean;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  preferredZoneId: CampusZoneId;
}

export type AppTab = 'home' | 'departments' | 'create' | 'chat' | 'profile';
