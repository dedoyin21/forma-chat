import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Circle,
  FileText,
  Hash,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Menu,
  MessageSquarePlus,
  MessageSquareText,
  Mic,
  MicOff,
  MonitorUp,
  Moon,
  Paperclip,
  Phone,
  PhoneOff,
  Plus,
  Radio,
  Search,
  Send,
  Settings,
  Smile,
  Sparkles,
  SunMedium,
  Users2,
  Video,
  X,
} from 'lucide-react';
import type { WebSocketService } from '../../services/webSocketService';
import type { AuthUser, Conversation, Message } from '../../types/chat';

interface ChatLayoutProps {
  darkMode: boolean;
  conversations: Conversation[];
  messages: Message[];
  selectedConversation: string;
  onSelectConversation: (id: string) => void;
  onSendMessage: (message: string) => void;
  onToggleDarkMode: () => void;
  users: AuthUser[];
  onStartDirectChat: (userId: string) => void;
  onCreateGroup: (groupName: string, memberIds: string[]) => void;
  socket: WebSocketService;
  user: AuthUser;
}

interface PresencePerson {
  name: string;
  role: string;
  status: 'available' | 'focus' | 'away';
}

type WorkspaceView =
  | 'home'
  | 'messages'
  | 'projects'
  | 'calls'
  | 'calendar'
  | 'activity'
  | 'settings';

interface SidebarAction {
  id: WorkspaceView;
  icon: typeof Home;
  label: string;
  description: string;
}

const sidebarActions: SidebarAction[] = [
  { id: 'home', icon: Home, label: 'Home', description: 'Workspace overview' },
  { id: 'messages', icon: MessageSquareText, label: 'Messages', description: 'Team conversations' },
  { id: 'projects', icon: LayoutGrid, label: 'Projects', description: 'Delivery status' },
  { id: 'calls', icon: Video, label: 'Calls', description: 'Meetings and rooms' },
  { id: 'calendar', icon: CalendarDays, label: 'Calendar', description: 'Today and upcoming' },
  { id: 'activity', icon: Radio, label: 'Activity', description: 'Recent updates' },
  { id: 'settings', icon: Settings, label: 'Settings', description: 'Preferences' },
];

const workspaceMembers: PresencePerson[] = [
  { name: 'Maya Lee', role: 'Design lead', status: 'available' },
  { name: 'Alex Johnson', role: 'Engineering', status: 'focus' },
  { name: 'Pedro Kim', role: 'Product', status: 'available' },
  { name: 'Rita Osei', role: 'Client success', status: 'away' },
];

const pinnedFiles = [
  { title: 'Sprint-plan-v4.fig', type: 'FIG', updated: '5 min ago' },
  { title: 'Q2 stakeholder notes', type: 'DOC', updated: 'Today' },
  { title: 'Launch checklist.pdf', type: 'PDF', updated: 'Yesterday' },
];

const projectCards = [
  { name: 'Client onboarding revamp', progress: '82%', status: 'Ready for QA' },
  { name: 'Marketing launch assets', progress: '64%', status: 'In design review' },
  { name: 'Mobile support rollout', progress: '46%', status: 'Engineering sprint' },
];

const callMoments = [
  { title: 'Daily standup', time: '10:00 AM', detail: '6 teammates confirmed' },
  { title: 'Design sync', time: '11:30 AM', detail: 'Review motion polish' },
  { title: 'Client checkpoint', time: '3:00 PM', detail: 'Presentation room open' },
];

const scheduleBlocks = [
  { title: 'Leadership update', time: '09:30 - 10:00', type: 'Briefing' },
  { title: 'Design sync', time: '11:30 - 12:00', type: 'Review' },
  { title: 'Product planning', time: '02:00 - 03:00', type: 'Workshop' },
];

const activityFeed = [
  'Alex pushed the engineering checklist to #engineering.',
  'Maya uploaded fresh review frames to #design-review.',
  'Rita added a launch blocker note for the client success team.',
];

const settingsGroups = [
  { title: 'Theme', value: 'Landing-page orange brand system' },
  { title: 'Notifications', value: 'Priority mentions and meeting reminders' },
  { title: 'Presence', value: 'Visible to workspace members' },
];

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U';

const getAvatarClass = (seed: string) => {
  const palettes = [
    'bg-[linear-gradient(135deg,#f58a07,#ffb347)] text-white',
    'bg-[linear-gradient(135deg,#7c4b1a,#d78c2c)] text-white',
    'bg-[linear-gradient(135deg,#2f4858,#618985)] text-white',
    'bg-[linear-gradient(135deg,#3d2c1a,#9d6730)] text-white',
    'bg-[linear-gradient(135deg,#44403c,#a8a29e)] text-white',
  ];

  const total = seed.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palettes[total % palettes.length];
};

const getPresenceTone = (status: PresencePerson['status']) => {
  if (status === 'available') {
    return 'bg-emerald-500';
  }

  if (status === 'focus') {
    return 'bg-amber-400';
  }

  return 'bg-slate-400';
};

const getTimestampLabel = () =>
  new Date().toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

const actionButtonClass =
  'flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[var(--panel-muted)] text-[var(--text-secondary)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:bg-[var(--panel-strong)] hover:text-[var(--text-primary)]';

const statusPillClass =
  'inline-flex items-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--panel-muted)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]';

const workspaceCopy: Record<WorkspaceView, { title: string; description: string }> = {
  home: {
    title: 'Workspace Home',
    description: 'A calm command center for team momentum, priorities, and live updates.',
  },
  messages: {
    title: 'Messages',
    description: 'Conversations built for quick decisions, context, and follow-through.',
  },
  projects: {
    title: 'Projects',
    description: 'Track delivery status, review pace, and the next milestones in one place.',
  },
  calls: {
    title: 'Calls',
    description: 'Keep meetings intentional with cleaner room summaries and upcoming syncs.',
  },
  calendar: {
    title: 'Calendar',
    description: 'See today’s sessions, review windows, and collaboration blocks at a glance.',
  },
  activity: {
    title: 'Activity',
    description: 'Follow the signal across your workspace without digging through every channel.',
  },
  settings: {
    title: 'Settings',
    description: 'Tune your workspace style, presence, and notifications to match your flow.',
  },
};

export default function ChatLayout({
  darkMode,
  conversations,
  messages,
  selectedConversation,
  onSelectConversation,
  onSendMessage,
  onToggleDarkMode,
  users,
  onStartDirectChat,
  onCreateGroup,
  socket,
  user,
}: ChatLayoutProps) {
  const [activeWorkspaceView, setActiveWorkspaceView] = useState<WorkspaceView>('messages');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [showDetailsPanel, setShowDetailsPanel] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [selectedGroupMemberIds, setSelectedGroupMemberIds] = useState<string[]>([]);
  const [inCall, setInCall] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [remoteScreenSharing, setRemoteScreenSharing] = useState(false);
  const [callStatus, setCallStatus] = useState('');
  const [draftMessage, setDraftMessage] = useState('');

  const selectedConversationRef = useRef(selectedConversation);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  const selectedConv = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedConversation),
    [conversations, selectedConversation],
  );

  const filteredConversations = useMemo(
    () => ({
      channels: conversations.filter(
        (conversation) =>
          conversation.type === 'group' &&
          conversation.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
      direct: conversations.filter(
        (conversation) =>
          conversation.type === 'direct' &&
          conversation.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    }),
    [conversations, searchQuery],
  );

  const matchingUsers = useMemo(
    () =>
      users.filter((candidate) =>
        candidate.name.toLowerCase().includes(userSearchQuery.toLowerCase()),
      ),
    [userSearchQuery, users],
  );

  const totalUnread = useMemo(
    () => conversations.reduce((sum, conversation) => sum + conversation.unread, 0),
    [conversations],
  );

  const activeDirects = useMemo(
    () =>
      conversations.filter((conversation) => conversation.type === 'direct' && conversation.online)
        .length,
    [conversations],
  );

  const conversationMembers = useMemo(() => {
    if (!selectedConv) {
      return workspaceMembers;
    }

    if (selectedConv.type === 'direct') {
      const directPartner = users.find((candidate) => candidate.name === selectedConv.name);
      return [
        {
          name: user.name,
          role: 'You',
          status: 'available' as const,
        },
        {
          name: directPartner?.name ?? selectedConv.name,
          role: 'Teammate',
          status: selectedConv.online ? ('available' as const) : ('away' as const),
        },
      ];
    }

    return workspaceMembers;
  }, [selectedConv, user.name, users]);

  useEffect(() => {
    selectedConversationRef.current = selectedConversation;
  }, [selectedConversation]);

  const clearRemoteStream = useCallback(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
  }, []);

  const clearLocalStream = useCallback(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  }, []);

  const stopStream = useCallback((stream: MediaStream | null) => {
    stream?.getTracks().forEach((track) => track.stop());
  }, []);

  const endCall = useCallback(
    (notifyPeer: boolean) => {
      const roomId = selectedConversationRef.current;

      if (notifyPeer && roomId) {
        socket.emit('call:end', {
          roomId,
          from: user.name,
        });
      }

      peerConnectionRef.current?.close();
      peerConnectionRef.current = null;

      stopStream(localStreamRef.current);
      if (cameraStreamRef.current && cameraStreamRef.current !== localStreamRef.current) {
        stopStream(cameraStreamRef.current);
      }

      localStreamRef.current = null;
      cameraStreamRef.current = null;
      clearLocalStream();
      clearRemoteStream();
      setInCall(false);
      setIsScreenSharing(false);
      setRemoteScreenSharing(false);
      setCallStatus('');
    },
    [clearLocalStream, clearRemoteStream, socket, stopStream, user.name],
  );

  const ensurePeerConnection = useCallback(
    (roomId: string) => {
      if (peerConnectionRef.current) {
        return peerConnectionRef.current;
      }

      const peerConnection = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          peerConnection.addTrack(track, localStreamRef.current as MediaStream);
        });
      }

      peerConnection.onicecandidate = (event) => {
        if (!event.candidate) {
          return;
        }

        socket.emit('call:ice-candidate', {
          roomId,
          from: user.name,
          candidate: event.candidate,
        });
      };

      peerConnection.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }

        setCallStatus('In call');
      };

      peerConnectionRef.current = peerConnection;
      return peerConnection;
    },
    [socket, user.name],
  );

  const startCall = useCallback(async () => {
    if (inCall || !selectedConversationRef.current) {
      return;
    }

    setInCall(true);
    setCallStatus('Connecting...');

    try {
      const roomId = selectedConversationRef.current;
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      localStreamRef.current = mediaStream;
      cameraStreamRef.current = mediaStream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = mediaStream;
      }

      const peerConnection = ensurePeerConnection(roomId);
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      socket.emit('call:offer', {
        roomId,
        from: user.name,
        offer,
      });

      setCallStatus('In call');
    } catch {
      setCallStatus('Connected without camera preview.');
    }
  }, [ensurePeerConnection, inCall, socket, user.name]);

  const stopScreenShare = useCallback(async () => {
    if (!isScreenSharing || !peerConnectionRef.current) {
      return;
    }

    const cameraTrack = cameraStreamRef.current?.getVideoTracks()[0];
    const videoSender = peerConnectionRef.current
      .getSenders()
      .find((sender) => sender.track?.kind === 'video');

    if (cameraTrack && videoSender) {
      await videoSender.replaceTrack(cameraTrack);
      localStreamRef.current = cameraStreamRef.current;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = cameraStreamRef.current;
      }
    }

    setIsScreenSharing(false);
    socket.emit('screen-share:stop', {
      roomId: selectedConversationRef.current,
      from: user.name,
    });
    setCallStatus('In call');
  }, [isScreenSharing, socket, user.name]);

  const startScreenShare = useCallback(async () => {
    if (!inCall || !peerConnectionRef.current) {
      setCallStatus('Start a call first to share your screen.');
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      const screenTrack = displayStream.getVideoTracks()[0];
      const videoSender = peerConnectionRef.current
        .getSenders()
        .find((sender) => sender.track?.kind === 'video');

      if (videoSender) {
        await videoSender.replaceTrack(screenTrack);
      }

      localStreamRef.current = displayStream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = displayStream;
      }

      screenTrack.onended = () => {
        void stopScreenShare();
      };

      setIsScreenSharing(true);
      socket.emit('screen-share:start', {
        roomId: selectedConversationRef.current,
        from: user.name,
      });
      setCallStatus('Sharing your screen');
    } catch {
      setCallStatus('Screen share was cancelled.');
    }
  }, [inCall, socket, stopScreenShare, user.name]);

  useEffect(() => {
    const handleOffer = async ({
      roomId,
      offer,
    }: {
      roomId: string;
      offer: RTCSessionDescriptionInit;
    }) => {
      if (roomId !== selectedConversationRef.current) {
        return;
      }

      setInCall(true);

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        localStreamRef.current = mediaStream;
        cameraStreamRef.current = mediaStream;

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = mediaStream;
        }

        const peerConnection = ensurePeerConnection(roomId);
        await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);

        socket.emit('call:answer', {
          roomId,
          from: user.name,
          answer,
        });

        setCallStatus('In call');
      } catch {
        setCallStatus('Joined call without camera preview.');
      }
    };

    const handleAnswer = async ({
      roomId,
      answer,
    }: {
      roomId: string;
      answer: RTCSessionDescriptionInit;
    }) => {
      if (roomId !== selectedConversationRef.current || !peerConnectionRef.current) {
        return;
      }

      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      setCallStatus('In call');
    };

    const handleIceCandidate = async ({
      roomId,
      candidate,
    }: {
      roomId: string;
      candidate: RTCIceCandidateInit;
    }) => {
      if (roomId !== selectedConversationRef.current || !peerConnectionRef.current) {
        return;
      }

      await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    };

    const handleCallEnded = ({ roomId }: { roomId: string }) => {
      if (roomId !== selectedConversationRef.current) {
        return;
      }

      endCall(false);
      setCallStatus('Call ended.');
    };

    const handleRemoteScreenShareStart = ({ roomId }: { roomId: string }) => {
      if (roomId === selectedConversationRef.current) {
        setRemoteScreenSharing(true);
      }
    };

    const handleRemoteScreenShareStop = ({ roomId }: { roomId: string }) => {
      if (roomId === selectedConversationRef.current) {
        setRemoteScreenSharing(false);
      }
    };

    socket.on('call:offer', handleOffer);
    socket.on('call:answer', handleAnswer);
    socket.on('call:ice-candidate', handleIceCandidate);
    socket.on('call:end', handleCallEnded);
    socket.on('screen-share:start', handleRemoteScreenShareStart);
    socket.on('screen-share:stop', handleRemoteScreenShareStop);

    return () => {
      socket.off('call:offer', handleOffer);
      socket.off('call:answer', handleAnswer);
      socket.off('call:ice-candidate', handleIceCandidate);
      socket.off('call:end', handleCallEnded);
      socket.off('screen-share:start', handleRemoteScreenShareStart);
      socket.off('screen-share:stop', handleRemoteScreenShareStop);
    };
  }, [endCall, ensurePeerConnection, socket, user.name]);

  useEffect(() => {
    return () => {
      endCall(false);
    };
  }, [endCall]);

  const handleSwitchWorkspaceView = (view: WorkspaceView) => {
    if (view !== 'messages' && inCall) {
      endCall(true);
    }

    setActiveWorkspaceView(view);
    setShowMobileSidebar(false);

    if (view !== 'messages') {
      setShowDetailsPanel(false);
    }
  };

  const handleSelectConversation = (conversationId: string) => {
    if (conversationId === selectedConversation) {
      setShowMobileSidebar(false);
      setActiveWorkspaceView('messages');
      return;
    }

    if (inCall) {
      endCall(true);
    }

    onSelectConversation(conversationId);
    setActiveWorkspaceView('messages');
    setShowMobileSidebar(false);
  };

  const toggleGroupMember = (memberId: string) => {
    setSelectedGroupMemberIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  };

  const resetGroupDraft = () => {
    setGroupName('');
    setUserSearchQuery('');
    setSelectedGroupMemberIds([]);
  };

  const handleCreateGroupDraft = () => {
    if (!groupName.trim() || selectedGroupMemberIds.length === 0) {
      return;
    }

    if (inCall) {
      endCall(true);
    }

    onCreateGroup(groupName, selectedGroupMemberIds);
    setActiveWorkspaceView('messages');
    setShowNewGroupModal(false);
    resetGroupDraft();
  };

  const handleSubmitMessage = () => {
    if (!draftMessage.trim()) {
      return;
    }

    onSendMessage(draftMessage.trim());
    setDraftMessage('');
  };

  const handleStartDirectConversation = (userId: string) => {
    if (inCall) {
      endCall(true);
    }

    onStartDirectChat(userId);
    setActiveWorkspaceView('messages');
    setShowNewChatModal(false);
    setUserSearchQuery('');
    setShowMobileSidebar(false);
  };

  const messagePlaceholder = selectedConv?.type === 'group'
    ? `Message #${selectedConv.name}`
    : `Message ${selectedConv?.name ?? 'your teammate'}`;

  const activitySummary = selectedConv?.type === 'group'
    ? `${conversationMembers.length} members`
    : selectedConv?.online
      ? 'Active now'
      : 'Offline';

  const activePageMeta = workspaceCopy[activeWorkspaceView];
  const isMessagesView = activeWorkspaceView === 'messages';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--app-bg)] text-[var(--text-primary)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-10%] top-[-12%] h-80 w-80 rounded-full bg-[var(--accent-soft)] blur-3xl" />
        <div className="absolute bottom-[-16%] right-[-6%] h-96 w-96 rounded-full bg-[var(--accent-soft-2)] blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1800px] gap-4 p-3 sm:p-4 lg:p-5">
        <aside className="glass-panel hidden w-[84px] flex-col items-center justify-between rounded-[28px] p-3 lg:flex">
          <div className="space-y-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-xl font-bold text-white shadow-[0_20px_50px_rgba(251,142,11,0.3)]">
              F
            </div>
            <div className="space-y-2">
              {sidebarActions.map((item) => {
                const Icon = item.icon;
                const active = activeWorkspaceView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => handleSwitchWorkspaceView(item.id)}
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl transition duration-200 ${
                      active
                        ? 'bg-[var(--accent)] text-white shadow-[0_16px_30px_rgba(251,142,11,0.3)]'
                        : 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--panel-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon size={20} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--panel-muted)] text-[var(--text-secondary)] transition hover:bg-[var(--panel-strong)] hover:text-[var(--text-primary)]"
            >
              {darkMode ? <SunMedium size={20} /> : <Moon size={20} />}
            </button>
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-semibold ${getAvatarClass(user.name)}`}
            >
              {getInitials(user.name)}
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 gap-4">
          <div
            className={`glass-panel fixed inset-y-3 left-3 z-40 w-[88vw] max-w-[360px] rounded-[30px] p-4 transition duration-300 lg:static lg:z-auto lg:w-[340px] lg:min-w-[340px] lg:translate-x-0 ${
              showMobileSidebar ? 'translate-x-0' : '-translate-x-[120%]'
            }`}
          >
            <div className="flex h-full flex-col">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--text-tertiary)]">
                    Forma Workspace
                  </div>
                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                    Office Chat
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMobileSidebar(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--panel-muted)] text-[var(--text-secondary)] lg:hidden"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-3">
                <div className="rounded-[22px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-4">
                  <div className="text-xs uppercase tracking-[0.22em] text-[var(--text-tertiary)]">
                    Inbox
                  </div>
                  <div className="mt-2 text-2xl font-semibold">{totalUnread}</div>
                  <div className="mt-1 text-sm text-[var(--text-secondary)]">Unread updates</div>
                </div>
                <div className="rounded-[22px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-4">
                  <div className="text-xs uppercase tracking-[0.22em] text-[var(--text-tertiary)]">
                    Live
                  </div>
                  <div className="mt-2 text-2xl font-semibold">{activeDirects}</div>
                  <div className="mt-1 text-sm text-[var(--text-secondary)]">Online teammates</div>
                </div>
              </div>

              <WorkspaceSwitcher
                activeWorkspaceView={activeWorkspaceView}
                onSwitchWorkspaceView={handleSwitchWorkspaceView}
              />

              {isMessagesView ? (
                <>
                  <div className="relative mb-5">
                    <Search
                      size={18}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
                    />
                    <input
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search conversations"
                      className="h-12 w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--panel-muted)] pl-11 pr-4 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="mb-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewChatModal(true)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_35px_rgba(251,142,11,0.28)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-strong)]"
                    >
                      <MessageSquarePlus size={18} />
                      New chat
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewGroupModal(true)}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[var(--panel-muted)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                    <ConversationSection
                      title="Channels"
                      icon={<Hash size={16} />}
                      conversations={filteredConversations.channels}
                      selectedConversation={selectedConversation}
                      onSelectConversation={handleSelectConversation}
                    />
                    <ConversationSection
                      title="Direct messages"
                      icon={<Users2 size={16} />}
                      conversations={filteredConversations.direct}
                      selectedConversation={selectedConversation}
                      onSelectConversation={handleSelectConversation}
                    />
                  </div>
                </>
              ) : (
                <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                  <div className="rounded-[24px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Sparkles size={18} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          {activePageMeta.title}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          {activePageMeta.description}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    {sidebarActions.map((item) => {
                      const Icon = item.icon;
                      const active = activeWorkspaceView === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSwitchWorkspaceView(item.id)}
                          className={`flex w-full items-center gap-3 rounded-[20px] border px-4 py-3 text-left transition ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border-soft)] bg-[var(--panel-muted)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${active ? 'bg-[var(--accent)] text-white' : 'bg-[var(--panel-strong)] text-[var(--text-secondary)]'}`}>
                            <Icon size={18} />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-[var(--text-primary)]">{item.label}</div>
                            <div className="text-xs text-[var(--text-secondary)]">{item.description}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-5 rounded-[24px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-4">
                <div className="flex items-center gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-semibold ${getAvatarClass(user.name)}`}>
                    {getInitials(user.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {user.name}
                    </div>
                    <div className="truncate text-xs text-[var(--text-secondary)]">{user.email}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <main className="glass-panel relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[30px]">
            {isMessagesView ? (
              selectedConv ? (
                <>
                  <header className="border-b border-[var(--border-soft)] px-4 py-4 sm:px-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                        <button
                          type="button"
                          onClick={() => setShowMobileSidebar(true)}
                          className={`${actionButtonClass} lg:hidden`}
                        >
                          <Menu size={18} />
                        </button>

                        <div className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold shadow-[0_10px_30px_rgba(15,23,42,0.14)] ${selectedConv.type === 'group' ? 'bg-[linear-gradient(135deg,var(--accent),#b45309)] text-white' : getAvatarClass(selectedConv.name)}`}>
                          {selectedConv.type === 'group' ? <Hash size={20} /> : selectedConv.avatar}
                          {selectedConv.type === 'direct' && selectedConv.online && (
                            <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--panel-strong)] bg-emerald-500" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="truncate text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[1.45rem]">
                              {selectedConv.type === 'group' ? `#${selectedConv.name}` : selectedConv.name}
                            </h2>
                            {remoteScreenSharing && (
                              <span className={statusPillClass}>Remote screen share</span>
                            )}
                            {callStatus && <span className={statusPillClass}>{callStatus}</span>}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)]">
                            <span>{activitySummary}</span>
                            <span className="hidden sm:inline">•</span>
                            <span>{messages.length} messages</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button type="button" onClick={onToggleDarkMode} className={actionButtonClass}>
                          {darkMode ? <SunMedium size={18} /> : <Moon size={18} />}
                        </button>
                        <button type="button" className={actionButtonClass}>
                          <Bell size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void startCall()}
                          className={`${actionButtonClass} hidden sm:flex`}
                        >
                          <Phone size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowDetailsPanel((prev) => !prev)}
                          className={actionButtonClass}
                        >
                          <ChevronRight
                            size={18}
                            className={`transition ${showDetailsPanel ? 'rotate-180' : ''}`}
                          />
                        </button>
                      </div>
                    </div>
                  </header>

                  <div className="relative flex min-h-0 flex-1">
                    <section className="flex min-w-0 flex-1 flex-col">
                      <div className="border-b border-[var(--border-soft)] px-4 py-3 sm:px-6">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={statusPillClass}>Today</span>
                          <span className={statusPillClass}>{getTimestampLabel()}</span>
                          {selectedConv.type === 'group' && (
                            <span className={statusPillClass}>Shared workspace</span>
                          )}
                        </div>
                      </div>

                      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
                        <div className="mx-auto flex max-w-4xl flex-col gap-5">
                          {messages.length === 0 ? (
                            <div className="rounded-[28px] border border-dashed border-[var(--border-soft)] bg-[var(--panel-muted)] p-10 text-center">
                              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                                <MessageSquareText size={24} />
                              </div>
                              <h3 className="text-lg font-semibold">Start the conversation</h3>
                              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                                Send a quick update, share a file, or kickoff a new discussion.
                              </p>
                            </div>
                          ) : (
                            messages.map((message, index) => {
                              const isMine = message.isMine;
                              return (
                                <div
                                  key={message.id}
                                  className={`flex gap-3 sm:gap-4 ${
                                    isMine ? 'justify-end' : 'justify-start'
                                  }`}
                                >
                                  {!isMine && (
                                    <div
                                      className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xs font-semibold shadow-[0_10px_26px_rgba(15,23,42,0.12)] ${getAvatarClass(message.senderName)}`}
                                    >
                                      {message.senderAvatar}
                                    </div>
                                  )}

                                  <div className={`max-w-[min(85%,42rem)] ${isMine ? 'items-end' : 'items-start'}`}>
                                    <div
                                      className={`mb-2 flex items-center gap-2 text-xs sm:text-sm ${
                                        isMine ? 'justify-end' : 'justify-start'
                                      }`}
                                    >
                                      {!isMine && (
                                        <span className="font-semibold text-[var(--text-primary)]">
                                          {message.senderName}
                                        </span>
                                      )}
                                      <span className="text-[var(--text-tertiary)]">
                                        {message.timestamp}
                                      </span>
                                    </div>

                                    <div
                                      className={`rounded-[24px] px-4 py-3 text-sm leading-7 shadow-[0_16px_40px_rgba(15,23,42,0.08)] sm:px-5 sm:text-[0.95rem] ${
                                        isMine
                                          ? 'rounded-br-[8px] bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-white'
                                          : 'rounded-bl-[8px] border border-[var(--border-soft)] bg-[var(--message-other)] text-[var(--text-primary)]'
                                      }`}
                                    >
                                      {message.content}
                                    </div>

                                    {!isMine && index === 0 && selectedConv.type === 'group' && (
                                      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                                        <div className="rounded-[22px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-4">
                                          <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                                              <FileText size={20} />
                                            </div>
                                            <div>
                                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                                Design-System-v3.fig
                                              </div>
                                              <div className="text-xs text-[var(--text-secondary)]">
                                                Shared for team review
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                                          <span className={statusPillClass}>3 eyes</span>
                                          <span className={statusPillClass}>2 approvals</span>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {isMine && (
                                    <div
                                      className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xs font-semibold shadow-[0_10px_26px_rgba(251,142,11,0.22)] ${getAvatarClass(user.name)}`}
                                    >
                                      {getInitials(user.name)}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      <div className="border-t border-[var(--border-soft)] px-4 py-4 sm:px-6 sm:py-5">
                        <div className="mx-auto max-w-4xl">
                          <div className="rounded-[28px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-3 shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
                            <textarea
                              value={draftMessage}
                              onChange={(event) => setDraftMessage(event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === 'Enter' && !event.shiftKey) {
                                  event.preventDefault();
                                  handleSubmitMessage();
                                }
                              }}
                              rows={1}
                              placeholder={messagePlaceholder}
                              className="min-h-[72px] w-full resize-none bg-transparent px-3 py-3 text-sm leading-7 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] sm:text-[0.95rem]"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] px-1 pt-3">
                              <div className="flex items-center gap-2">
                                <button type="button" className={actionButtonClass}>
                                  <Paperclip size={18} />
                                </button>
                                <button type="button" className={actionButtonClass}>
                                  <ImageIcon size={18} />
                                </button>
                                <button type="button" className={actionButtonClass}>
                                  <Smile size={18} />
                                </button>
                                <button
                                  type="button"
                                  onClick={inCall ? endCall.bind(null, true) : () => void startCall()}
                                  className={`${actionButtonClass} sm:hidden`}
                                >
                                  {inCall ? <PhoneOff size={18} /> : <Phone size={18} />}
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={handleSubmitMessage}
                                disabled={!draftMessage.trim()}
                                className="flex h-12 items-center gap-2 rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] px-5 text-sm font-semibold text-white shadow-[0_18px_35px_rgba(251,142,11,0.28)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Send
                                <Send size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    <aside
                      className={`border-l border-[var(--border-soft)] bg-[var(--panel-muted)]/70 backdrop-blur-xl transition-all duration-300 ${
                        showDetailsPanel
                          ? 'absolute inset-y-0 right-0 z-20 w-full max-w-[360px] translate-x-0 lg:static lg:w-[320px]'
                          : 'pointer-events-none absolute inset-y-0 right-0 z-20 w-full max-w-[360px] translate-x-full lg:pointer-events-auto lg:static lg:w-0 lg:translate-x-0 lg:border-l-0 lg:opacity-0'
                      }`}
                    >
                      <div className={`${showDetailsPanel ? 'flex' : 'hidden lg:hidden'} h-full flex-col`}>
                        <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
                          <div>
                            <div className="text-xs uppercase tracking-[0.24em] text-[var(--text-tertiary)]">
                              Workspace details
                            </div>
                            <div className="mt-1 text-lg font-semibold">Conversation panel</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowDetailsPanel(false)}
                            className={actionButtonClass}
                          >
                            <X size={18} />
                          </button>
                        </div>

                        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
                          <div className="rounded-[24px] border border-[var(--border-soft)] bg-[var(--panel-strong)] p-5">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${selectedConv.type === 'group' ? 'bg-[linear-gradient(135deg,var(--accent),#b45309)] text-white' : getAvatarClass(selectedConv.name)}`}>
                                {selectedConv.type === 'group' ? <Hash size={20} /> : selectedConv.avatar}
                              </div>
                              <div>
                                <div className="text-base font-semibold text-[var(--text-primary)]">
                                  {selectedConv.type === 'group' ? `#${selectedConv.name}` : selectedConv.name}
                                </div>
                                <div className="text-sm text-[var(--text-secondary)]">{activitySummary}</div>
                              </div>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3">
                              <MetricCard label="Messages" value={`${messages.length}`} />
                              <MetricCard label="Unread" value={`${selectedConv.unread}`} />
                            </div>
                          </div>

                          <div className="rounded-[24px] border border-[var(--border-soft)] bg-[var(--panel-strong)] p-5">
                            <div className="mb-4 flex items-center justify-between">
                              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                                People
                              </h3>
                              <span className="text-xs text-[var(--text-tertiary)]">
                                {conversationMembers.length} visible
                              </span>
                            </div>
                            <div className="space-y-3">
                              {conversationMembers.map((member) => (
                                <div key={member.name} className="flex items-center gap-3">
                                  <div className={`flex h-10 w-10 items-center justify-center rounded-2xl text-xs font-semibold ${getAvatarClass(member.name)}`}>
                                    {getInitials(member.name)}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                      {member.name}
                                    </div>
                                    <div className="text-xs text-[var(--text-secondary)]">{member.role}</div>
                                  </div>
                                  <span className={`h-2.5 w-2.5 rounded-full ${getPresenceTone(member.status)}`} />
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-[24px] border border-[var(--border-soft)] bg-[var(--panel-strong)] p-5">
                            <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
                              Shared files
                            </h3>
                            <div className="space-y-3">
                              {pinnedFiles.map((file) => (
                                <div
                                  key={file.title}
                                  className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--panel-muted)] p-3"
                                >
                                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]">
                                    {file.type}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                      {file.title}
                                    </div>
                                    <div className="text-xs text-[var(--text-secondary)]">{file.updated}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-[24px] border border-[var(--border-soft)] bg-[linear-gradient(135deg,var(--accent-soft),transparent)] p-5">
                            <div className="text-xs uppercase tracking-[0.24em] text-[var(--text-tertiary)]">
                              Next up
                            </div>
                            <div className="mt-2 text-base font-semibold text-[var(--text-primary)]">
                              Design sync at 11:00 AM
                            </div>
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">
                              Review handoff notes, open QA items, and launch readiness.
                            </p>
                          </div>
                        </div>
                      </div>
                    </aside>

                    {inCall && (
                      <div className="absolute inset-0 z-30 flex flex-col bg-[var(--panel-strong)] backdrop-blur-xl">
                        <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-4 py-4 sm:px-6">
                          <div>
                            <div className="text-xs uppercase tracking-[0.24em] text-[var(--text-tertiary)]">
                              Live call
                            </div>
                            <div className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                              {selectedConv.type === 'group' ? `#${selectedConv.name}` : selectedConv.name}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {remoteScreenSharing && <span className={statusPillClass}>Remote sharing</span>}
                            {callStatus && <span className={statusPillClass}>{callStatus}</span>}
                            <button type="button" onClick={() => endCall(true)} className={actionButtonClass}>
                              <X size={18} />
                            </button>
                          </div>
                        </div>

                        <div className="grid min-h-0 flex-1 gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_280px] sm:p-6">
                          <div className="grid min-h-0 gap-4 sm:grid-rows-[minmax(0,1fr)_180px]">
                            <div className="relative overflow-hidden rounded-[28px] border border-[var(--border-soft)] bg-[linear-gradient(160deg,#3d2c1a,#1f2937)] shadow-[0_24px_60px_rgba(2,6,23,0.45)]">
                              <video
                                ref={remoteVideoRef}
                                autoPlay
                                playsInline
                                className="h-full w-full object-cover"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_45%)]" />
                              <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/35 px-3 py-2 text-sm text-white backdrop-blur-md">
                                <Circle size={10} className="fill-emerald-400 text-emerald-400" />
                                {selectedConv.type === 'group' ? 'Team room' : selectedConv.name}
                              </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                              {[
                                { label: `${user.name} (You)`, muted: false },
                                { label: 'Maya Lee', muted: false },
                                { label: 'Alex Johnson', muted: true },
                              ].map((participant, index) => (
                                <div
                                  key={participant.label}
                                  className="relative overflow-hidden rounded-[24px] border border-[var(--border-soft)] bg-[linear-gradient(145deg,#2b2118,#374151)] p-4 text-white"
                                >
                                  {index === 0 ? (
                                    <video
                                      ref={localVideoRef}
                                      autoPlay
                                      muted
                                      playsInline
                                      className="absolute inset-0 h-full w-full object-cover"
                                    />
                                  ) : null}
                                  <div className="pointer-events-none absolute inset-0 bg-black/25" />
                                  <div className="relative flex h-full flex-col justify-between">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-sm font-semibold backdrop-blur-md">
                                      {getInitials(participant.label)}
                                    </div>
                                    <div className="flex items-center justify-between rounded-2xl bg-black/30 px-3 py-2 backdrop-blur-md">
                                      <span className="text-sm font-medium">{participant.label}</span>
                                      {participant.muted ? <MicOff size={16} /> : <Mic size={16} />}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex min-h-0 flex-col rounded-[28px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-5">
                            <div className="text-xs uppercase tracking-[0.24em] text-[var(--text-tertiary)]">
                              Participants
                            </div>
                            <div className="mt-4 space-y-3">
                              {conversationMembers.map((member) => (
                                <div key={member.name} className="flex items-center gap-3 rounded-2xl bg-[var(--panel-strong)] p-3">
                                  <div className={`flex h-10 w-10 items-center justify-center rounded-2xl text-xs font-semibold ${getAvatarClass(member.name)}`}>
                                    {getInitials(member.name)}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                      {member.name}
                                    </div>
                                    <div className="text-xs text-[var(--text-secondary)]">{member.role}</div>
                                  </div>
                                  <span className={`h-2.5 w-2.5 rounded-full ${getPresenceTone(member.status)}`} />
                                </div>
                              ))}
                            </div>

                            <div className="mt-auto pt-6">
                              <div className="grid grid-cols-3 gap-3">
                                <button
                                  type="button"
                                  onClick={() => void startScreenShare()}
                                  className={`${actionButtonClass} h-14 w-full ${isScreenSharing ? 'border-[var(--accent)] text-[var(--accent)]' : ''}`}
                                >
                                  <MonitorUp size={18} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => endCall(true)}
                                  className="flex h-14 w-full items-center justify-center rounded-2xl bg-rose-500 text-white shadow-[0_18px_35px_rgba(244,63,94,0.28)] transition hover:-translate-y-0.5"
                                >
                                  <PhoneOff size={18} />
                                </button>
                                <button type="button" className={`${actionButtonClass} h-14 w-full`}>
                                  <Mic size={18} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <EmptyMessagesState onOpenSidebar={() => setShowMobileSidebar(true)} />
              )
            ) : (
              <WorkspaceViewPanel
                darkMode={darkMode}
                activeWorkspaceView={activeWorkspaceView}
                onOpenSidebar={() => setShowMobileSidebar(true)}
                onToggleDarkMode={onToggleDarkMode}
                onGoToMessages={() => handleSwitchWorkspaceView('messages')}
                totalUnread={totalUnread}
                activeDirects={activeDirects}
              />
            )}
          </main>
        </div>
      </div>

      {showMobileSidebar && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setShowMobileSidebar(false)}
          className="fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-sm lg:hidden"
        />
      )}

      {showNewChatModal && (
        <ModalShell
          title="Start a new conversation"
          description="Reach a teammate instantly with a cleaner, faster office chat flow."
          onClose={() => {
            setShowNewChatModal(false);
            setUserSearchQuery('');
          }}
        >
          <div className="relative mb-4">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
            />
            <input
              value={userSearchQuery}
              onChange={(event) => setUserSearchQuery(event.target.value)}
              placeholder="Search teammates"
              className="h-12 w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--panel-muted)] pl-11 pr-4 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent)]"
            />
          </div>

          <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
            {matchingUsers.map((candidate) => (
              <button
                key={candidate.id}
                type="button"
                onClick={() => handleStartDirectConversation(candidate.id)}
                className="flex w-full items-center gap-3 rounded-[22px] border border-[var(--border-soft)] bg-[var(--panel-muted)] px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:bg-[var(--panel-strong)]"
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-semibold ${getAvatarClass(candidate.name)}`}>
                  {getInitials(candidate.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {candidate.name}
                  </div>
                  <div className="truncate text-xs text-[var(--text-secondary)]">
                    {candidate.email}
                  </div>
                </div>
                <ChevronRight size={18} className="text-[var(--text-tertiary)]" />
              </button>
            ))}
          </div>
        </ModalShell>
      )}

      {showNewGroupModal && (
        <ModalShell
          title="Create a new channel"
          description="Set up a focused team space with the right people and a crisp structure."
          onClose={() => {
            setShowNewGroupModal(false);
            resetGroupDraft();
          }}
        >
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
                Channel name
              </label>
              <input
                value={groupName}
                onChange={(event) => setGroupName(event.target.value)}
                placeholder="design-crit"
                className="h-12 w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--panel-muted)] px-4 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
                Invite teammates
              </label>
              <div className="relative mb-3">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
                />
                <input
                  value={userSearchQuery}
                  onChange={(event) => setUserSearchQuery(event.target.value)}
                  placeholder="Search users"
                  className="h-12 w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--panel-muted)] pl-11 pr-4 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent)]"
                />
              </div>

              <div className="max-h-[260px] space-y-2 overflow-y-auto rounded-[24px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-2">
                {matchingUsers.map((candidate) => {
                  const checked = selectedGroupMemberIds.includes(candidate.id);
                  return (
                    <button
                      key={candidate.id}
                      type="button"
                      onClick={() => toggleGroupMember(candidate.id)}
                      className={`flex w-full items-center justify-between rounded-[18px] px-4 py-3 text-left transition ${
                        checked
                          ? 'border border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border border-transparent hover:bg-[var(--panel-strong)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-2xl text-xs font-semibold ${getAvatarClass(candidate.name)}`}>
                          {getInitials(candidate.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {candidate.name}
                          </div>
                          <div className="truncate text-xs text-[var(--text-secondary)]">
                            {candidate.email}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                          checked
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-[var(--border-strong)] text-transparent'
                        }`}
                      >
                        ✓
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowNewGroupModal(false);
                  resetGroupDraft();
                }}
                className="flex-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--panel-muted)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--panel-strong)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateGroupDraft}
                disabled={!groupName.trim() || selectedGroupMemberIds.length === 0}
                className="flex-1 rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_35px_rgba(251,142,11,0.28)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Create channel
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}

function WorkspaceSwitcher({
  activeWorkspaceView,
  onSwitchWorkspaceView,
}: {
  activeWorkspaceView: WorkspaceView;
  onSwitchWorkspaceView: (view: WorkspaceView) => void;
}) {
  return (
    <div className="mb-5">
      <div className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--text-tertiary)]">
        Workspace Pages
      </div>
      <div className="flex flex-wrap gap-2">
        {sidebarActions.map((item) => {
          const active = activeWorkspaceView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchWorkspaceView(item.id)}
              className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[var(--accent)] text-white shadow-[0_10px_25px_rgba(251,142,11,0.22)]'
                  : 'border border-[var(--border-soft)] bg-[var(--panel-muted)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function EmptyMessagesState({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center p-8 text-center">
      <div>
        <button
          type="button"
          onClick={onOpenSidebar}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--accent-soft)] text-[var(--accent)] lg:hidden"
        >
          <Menu size={28} />
        </button>
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--accent-soft)] text-[var(--accent)] max-lg:hidden">
          <MessageSquareText size={28} />
        </div>
        <h2 className="text-2xl font-semibold">Select a conversation</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Choose a channel or direct message to continue.
        </p>
      </div>
    </div>
  );
}

function WorkspaceViewPanel({
  darkMode,
  activeWorkspaceView,
  onOpenSidebar,
  onToggleDarkMode,
  onGoToMessages,
  totalUnread,
  activeDirects,
}: {
  darkMode: boolean;
  activeWorkspaceView: WorkspaceView;
  onOpenSidebar: () => void;
  onToggleDarkMode: () => void;
  onGoToMessages: () => void;
  totalUnread: number;
  activeDirects: number;
}) {
  const page = workspaceCopy[activeWorkspaceView];

  return (
    <>
      <header className="border-b border-[var(--border-soft)] px-4 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <button type="button" onClick={onOpenSidebar} className={`${actionButtonClass} lg:hidden`}>
              <Menu size={18} />
            </button>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-white shadow-[0_16px_30px_rgba(251,142,11,0.24)]">
              {getWorkspaceIcon(activeWorkspaceView)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[1.45rem]">
                {page.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{page.description}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={onToggleDarkMode} className={actionButtonClass}>
              {darkMode ? <SunMedium size={18} /> : <Moon size={18} />}
            </button>
            <button type="button" className={actionButtonClass}>
              <Bell size={18} />
            </button>
            <button
              type="button"
              onClick={onGoToMessages}
              className="hidden items-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_35px_rgba(251,142,11,0.28)] transition hover:-translate-y-0.5 sm:flex"
            >
              Open messages
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-5">
          <div className="grid gap-4 md:grid-cols-3">
            <OverviewCard title="Unread threads" value={`${totalUnread}`} subtitle="Conversations waiting for response" />
            <OverviewCard title="Online now" value={`${activeDirects}`} subtitle="Teammates active in the workspace" />
            <OverviewCard title="Brand theme" value="Landing" subtitle="Orange workspace styling applied" />
          </div>

          {activeWorkspaceView === 'home' && (
            <>
              <FeatureHero
                title="Keep the whole office aligned"
                description="See what matters first, move between work modes fast, and keep the interface warm, clear, and distraction-light."
                badge="Workspace overview"
              />
              <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                <PanelCard title="Today’s focus">
                  <div className="space-y-3">
                    {projectCards.map((project) => (
                      <InfoRow key={project.name} title={project.name} subtitle={`${project.progress} complete`} trailing={project.status} />
                    ))}
                  </div>
                </PanelCard>
                <PanelCard title="Live energy">
                  <div className="space-y-3">
                    <StatusRow label="Messages answered" value="24 today" tone="success" />
                    <StatusRow label="Meetings scheduled" value="3 today" tone="neutral" />
                    <StatusRow label="Pending approvals" value="2 open" tone="warning" />
                  </div>
                </PanelCard>
              </div>
            </>
          )}

          {activeWorkspaceView === 'projects' && (
            <div className="grid gap-4 lg:grid-cols-3">
              {projectCards.map((project) => (
                <PanelCard key={project.name} title={project.name}>
                  <div className="text-3xl font-semibold text-[var(--text-primary)]">{project.progress}</div>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{project.status}</p>
                  <div className="mt-4 h-2 rounded-full bg-[var(--panel-muted)]">
                    <div
                      className="h-2 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))]"
                      style={{ width: project.progress }}
                    />
                  </div>
                </PanelCard>
              ))}
            </div>
          )}

          {activeWorkspaceView === 'calls' && (
            <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <PanelCard title="Upcoming calls">
                <div className="space-y-3">
                  {callMoments.map((call) => (
                    <InfoRow key={call.title} title={call.title} subtitle={call.detail} trailing={call.time} />
                  ))}
                </div>
              </PanelCard>
              <FeatureHero
                title="Meetings feel lighter here"
                description="Rooms, follow-up, and visibility are grouped clearly so teams can move from discussion to action without friction."
                badge="Calls overview"
                compact
              />
            </div>
          )}

          {activeWorkspaceView === 'calendar' && (
            <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
              <FeatureHero
                title="A schedule that is easy to scan"
                description="Important reviews, checkpoints, and internal syncs stay obvious without overwhelming the day."
                badge="Today"
                compact
              />
              <PanelCard title="Schedule blocks">
                <div className="space-y-3">
                  {scheduleBlocks.map((block) => (
                    <InfoRow key={block.title} title={block.title} subtitle={block.type} trailing={block.time} />
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {activeWorkspaceView === 'activity' && (
            <PanelCard title="Recent workspace activity">
              <div className="space-y-3">
                {activityFeed.map((item) => (
                  <div key={item} className="flex items-start gap-3 rounded-[20px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-4">
                    <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Radio size={16} />
                    </div>
                    <p className="text-sm leading-6 text-[var(--text-primary)]">{item}</p>
                  </div>
                ))}
              </div>
            </PanelCard>
          )}

          {activeWorkspaceView === 'settings' && (
            <div className="grid gap-4 lg:grid-cols-3">
              {settingsGroups.map((group) => (
                <PanelCard key={group.title} title={group.title}>
                  <p className="text-sm leading-6 text-[var(--text-secondary)]">{group.value}</p>
                </PanelCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function getWorkspaceIcon(view: WorkspaceView) {
  const size = 18;
  switch (view) {
    case 'home':
      return <Home size={size} />;
    case 'messages':
      return <MessageSquareText size={size} />;
    case 'projects':
      return <LayoutGrid size={size} />;
    case 'calls':
      return <Video size={size} />;
    case 'calendar':
      return <CalendarDays size={size} />;
    case 'activity':
      return <Radio size={size} />;
    case 'settings':
      return <Settings size={size} />;
    default:
      return <Sparkles size={size} />;
  }
}

interface ConversationSectionProps {
  title: string;
  icon: ReactNode;
  conversations: Conversation[];
  selectedConversation: string;
  onSelectConversation: (id: string) => void;
}

function ConversationSection({
  title,
  icon,
  conversations,
  selectedConversation,
  onSelectConversation,
}: ConversationSectionProps) {
  return (
    <section className="mb-6">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--text-tertiary)]">
        {icon}
        {title}
      </div>

      <div className="space-y-2">
        {conversations.map((conversation) => {
          const selected = selectedConversation === conversation.id;
          return (
            <button
              key={conversation.id}
              type="button"
              onClick={() => onSelectConversation(conversation.id)}
              className={`group flex w-full items-center gap-3 rounded-[22px] border px-3 py-3 text-left transition duration-200 ${
                selected
                  ? 'border-[var(--accent)] bg-[linear-gradient(135deg,var(--accent-soft),transparent)] shadow-[0_16px_35px_rgba(251,142,11,0.12)]'
                  : 'border-transparent hover:border-[var(--border-soft)] hover:bg-[var(--panel-muted)]'
              }`}
            >
              <div
                className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold ${
                  conversation.type === 'group'
                    ? 'bg-[linear-gradient(135deg,var(--accent),#b45309)] text-white'
                    : getAvatarClass(conversation.name)
                }`}
              >
                {conversation.type === 'group' ? <Hash size={18} /> : conversation.avatar}
                {conversation.type === 'direct' && conversation.online && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--panel-strong)] bg-emerald-500" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {conversation.type === 'group' ? `#${conversation.name}` : conversation.name}
                  </span>
                  <span className="text-[11px] text-[var(--text-tertiary)]">{conversation.timestamp}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="truncate text-xs text-[var(--text-secondary)]">
                    {conversation.lastMessage}
                  </p>
                  {conversation.unread > 0 && (
                    <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[11px] font-semibold text-white">
                      {conversation.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function OverviewCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-[24px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-5">
      <div className="text-xs uppercase tracking-[0.22em] text-[var(--text-tertiary)]">{title}</div>
      <div className="mt-3 text-3xl font-semibold text-[var(--text-primary)]">{value}</div>
      <div className="mt-2 text-sm text-[var(--text-secondary)]">{subtitle}</div>
    </div>
  );
}

function FeatureHero({
  title,
  description,
  badge,
  compact = false,
}: {
  title: string;
  description: string;
  badge: string;
  compact?: boolean;
}) {
  return (
    <div className={`rounded-[28px] border border-[var(--border-soft)] bg-[linear-gradient(135deg,var(--accent-soft),rgba(255,255,255,0.45))] p-6 ${compact ? '' : 'md:p-8'}`}>
      <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
        <Sparkles size={14} />
        {badge}
      </div>
      <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">{title}</h3>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--text-secondary)]">{description}</p>
    </div>
  );
}

function PanelCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[24px] border border-[var(--border-soft)] bg-[var(--panel-strong)] p-5">
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function InfoRow({
  title,
  subtitle,
  trailing,
}: {
  title: string;
  subtitle: string;
  trailing: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[20px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
        <CheckCircle2 size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{title}</div>
        <div className="text-xs text-[var(--text-secondary)]">{subtitle}</div>
      </div>
      <div className="text-xs font-semibold text-[var(--text-tertiary)]">{trailing}</div>
    </div>
  );
}

function StatusRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'success' | 'warning' | 'neutral';
}) {
  const toneClass =
    tone === 'success'
      ? 'bg-emerald-500'
      : tone === 'warning'
        ? 'bg-amber-400'
        : 'bg-[var(--accent)]';

  return (
    <div className="flex items-center justify-between rounded-[20px] border border-[var(--border-soft)] bg-[var(--panel-muted)] px-4 py-3">
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${toneClass}`} />
        <span className="text-sm text-[var(--text-primary)]">{label}</span>
      </div>
      <span className="text-sm font-semibold text-[var(--text-secondary)]">{value}</span>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] border border-[var(--border-soft)] bg-[var(--panel-muted)] p-3">
      <div className="text-xs uppercase tracking-[0.22em] text-[var(--text-tertiary)]">
        {label}
      </div>
      <div className="mt-2 text-lg font-semibold text-[var(--text-primary)]">{value}</div>
    </div>
  );
}

interface ModalShellProps {
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}

function ModalShell({ title, description, onClose, children }: ModalShellProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-xl rounded-[32px] p-6 shadow-[0_32px_80px_rgba(15,23,42,0.28)] sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{description}</p>
          </div>
          <button type="button" onClick={onClose} className={actionButtonClass}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
