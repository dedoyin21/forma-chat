import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  FileText,
  Hash,
  Home,
  Image as ImageIcon,
  MessageSquareText,
  Mic,
  MicOff,
  MonitorUp,
  Paperclip,
  PhoneOff,
  Plus,
  Radio,
  Search,
  Send,
  Settings,
  Smile,
  Video,
  X,
} from 'lucide-react';
import type { WebSocketService } from '../../services/webSocketService';
import type { AuthUser, Conversation, Message } from '../../types/chat';

interface ChatLayoutProps {
  conversations: Conversation[];
  messages: Message[];
  selectedConversation: string;
  onSelectConversation: (id: string) => void;
  onSendMessage: (message: string) => void;
  users: AuthUser[];
  onStartDirectChat: (userId: string) => void;
  onCreateGroup: (groupName: string, memberIds: string[]) => void;
  socket: WebSocketService;
  user: AuthUser;
}

interface PresencePerson {
  name: string;
  status: string;
  initials: string;
  tone: string;
  dot: string;
}

const sidebarActions = [
  { icon: Home, active: false, label: 'Home' },
  { icon: MessageSquareText, active: true, label: 'Messages' },
  { icon: Video, active: false, label: 'Calls' },
  { icon: CalendarDays, active: false, label: 'Calendar' },
  { icon: FileText, active: false, label: 'Files' },
  { icon: Radio, active: false, label: 'Activity' },
  { icon: Settings, active: false, label: 'Settings' },
];

const workspaceMembers: PresencePerson[] = [
  { name: 'Sarah R.', status: 'active', initials: 'SR', tone: 'bg-[#fff0dd] text-[#f47a00]', dot: 'bg-[#10c88d]' },
  { name: 'Maya Lee', status: 'in call', initials: 'ML', tone: 'bg-[#d5f6df] text-[#2f8f58]', dot: 'bg-[#ff850c]' },
  { name: 'Alex J.', status: 'active', initials: 'AJ', tone: 'bg-[#d9e8ff] text-[#3462cc]', dot: 'bg-[#10c88d]' },
  { name: 'Pedro K.', status: 'busy', initials: 'PK', tone: 'bg-[#fff3b7] text-[#c98c11]', dot: 'bg-[#ffb117]' },
  { name: 'Rita O.', status: 'away', initials: 'RO', tone: 'bg-[#2c2c2d] text-[#bcb7b0]', dot: 'bg-[#b8b3ad]' },
];

const pinnedFiles = [
  { label: 'FIG', title: 'Design-System-v3', meta: 'Today', tone: 'bg-[#fff0df] text-[#f47a00]' },
  { label: 'PDF', title: 'Brand Guide 2025', meta: 'Apr 24', tone: 'bg-[#dce9ff] text-[#3254cc]' },
  { label: 'DOC', title: 'Q2 Review Notes', meta: 'Apr 21', tone: 'bg-[#d4f4dd] text-[#2f965a]' },
];

const callChat = [
  { initials: 'ML', tone: 'bg-[#0b6a49] text-[#84efbc]', name: 'Maya', text: 'Can you share the Figma link?' },
  { initials: 'SR', tone: 'bg-[#5c3511] text-[#ffca8b]', name: 'You', text: 'Sharing now - check #design-review' },
  { initials: 'AJ', tone: 'bg-[#213863] text-[#8db6ff]', name: 'Alex', text: 'I can see it' },
];

const callParticipants = [
  { name: 'Sarah R.', initials: 'SR', tone: 'bg-[#5c3511] text-[#ffca8b]', muted: false },
  { name: 'Maya Lee', initials: 'ML', tone: 'bg-[#0b6a49] text-[#84efbc]', muted: false },
  { name: 'Alex J.', initials: 'AJ', tone: 'bg-[#213863] text-[#8db6ff]', muted: true },
  { name: 'Pedro K.', initials: 'PK', tone: 'bg-[#58400e] text-[#f1c748]', muted: false },
];

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U';

const getAvatarTone = (initials: string) => {
  const tones: Record<string, string> = {
    SR: 'bg-[#ff7f07] text-white',
    AJ: 'bg-[#cfe0ff] text-[#335fd0]',
    ML: 'bg-[#c9f4d4] text-[#2a9b62]',
    PK: 'bg-[#f08cf8] text-white',
    RO: 'bg-[#8189a0] text-white',
    TW: 'bg-[#202c4b] text-[#89aaf7]',
  };

  return tones[initials] ?? 'bg-[#f7efe1] text-[#f47a00]';
};

const getStatusTextColor = (status: string) => {
  if (status === 'active') {
    return 'text-[#10c88d]';
  }

  if (status === 'in call') {
    return 'text-[#ff850c]';
  }

  if (status === 'busy') {
    return 'text-[#ffb117]';
  }

  return 'text-[#b8b3ad]';
};

export default function ChatLayout({
  conversations,
  messages,
  selectedConversation,
  onSelectConversation,
  onSendMessage,
  users,
  onStartDirectChat,
  onCreateGroup,
  socket,
  user,
}: ChatLayoutProps) {
  const [searchQuery, setSearchQuery] = useState('');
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

  const selectedConv = conversations.find((conversation) => conversation.id === selectedConversation);

  const groupedConversations = useMemo(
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

  const matchingUsers = users.filter((candidate) =>
    candidate.name.toLowerCase().includes(userSearchQuery.toLowerCase()),
  );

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

  const endCall = useCallback((notifyPeer: boolean) => {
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
  }, [clearLocalStream, clearRemoteStream, socket, stopStream, user.name]);

  const ensurePeerConnection = useCallback((roomId: string) => {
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
  }, [socket, user.name]);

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
    const handleOffer = async ({ roomId, offer }: { roomId: string; offer: RTCSessionDescriptionInit }) => {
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

    const handleAnswer = async ({ roomId, answer }: { roomId: string; answer: RTCSessionDescriptionInit }) => {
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

  const handleSelectConversation = (conversationId: string) => {
    if (conversationId === selectedConversation) {
      return;
    }

    if (inCall) {
      endCall(true);
    }

    onSelectConversation(conversationId);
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

  const handleCreateGroup = () => {
    if (!groupName.trim() || selectedGroupMemberIds.length === 0) {
      return;
    }

    if (inCall) {
      endCall(true);
    }

    onCreateGroup(groupName, selectedGroupMemberIds);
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
  };

  const channelLabel = selectedConv?.type === 'group' ? `#${selectedConv.name}` : selectedConv?.name ?? '';
  const messagePlaceholder = selectedConv?.type === 'group'
    ? `Message #${selectedConv.name}`
    : `Message ${selectedConv?.name ?? 'conversation'}`;

  return (
    <div className="min-h-screen bg-[#15120f] p-4 text-white">
      <div className="h-[calc(100vh-2rem)] overflow-hidden rounded-[26px] border border-[#e7dbc8] bg-[#181512] shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        {inCall ? (
          <div className="grid h-full grid-rows-[96px_minmax(0,1fr)_150px] bg-[#12100d]">
            <header className="flex items-center justify-between border-b border-[#2b241e] px-10">
              <div className="flex items-center gap-4">
                <button className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#5a3311] text-[#ffb15f]">
                  <Video size={24} />
                </button>
                <div className="text-[22px] font-medium text-white">{channelLabel}</div>
                <div className="rounded-full border border-[#a13636] bg-[#4f1d1d] px-6 py-2 text-[18px] text-[#ff9d9d]">REC</div>
              </div>
                <div className="flex items-center gap-8">
                  <div className="text-[18px] text-[#aab6d6]">32:14</div>
                  <div className="flex items-center gap-3 text-[18px] text-[#7a8bb1]">
                    <span className="h-4 w-4 rounded-full bg-[#10c88d]" />
                    <span>HD - stable</span>
                  </div>
                  {remoteScreenSharing && <div className="text-[16px] text-[#ffb15f]">Remote sharing</div>}
                  <button className="rounded-2xl border border-[#3f3a34] bg-[#26231f] px-7 py-3 text-[18px] text-[#bfc6d8]">Invite</button>
                </div>
              </header>

            <div className="grid min-h-0 grid-cols-[minmax(0,1fr)_400px]">
              <div className="grid grid-cols-2 gap-5 border-r border-[#2b241e] p-7">
                {[
                  { name: `${user.name} (you)`, initials: getInitials(user.name), tile: 'bg-[#431a00] ring-2 ring-[#ff8a00]' },
                  { name: 'Maya Lee', initials: 'ML', tile: 'bg-[#003f18]' },
                  { name: 'Alex Johnson', initials: 'AJ', tile: 'bg-[#172952]', muted: true, inset: true },
                  { name: 'Pedro Kim', initials: 'PK', tile: 'bg-[#3d2200]' },
                ].map((participant) => (
                  <div
                    key={participant.name}
                    className={`relative overflow-hidden rounded-3xl ${participant.tile}`}
                  >
                    <div className="absolute inset-0 opacity-10" />
                    <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/20 text-[28px]">
                      {participant.initials}
                    </div>
                    {participant.inset && (
                      <div className="absolute bottom-10 left-10 flex h-37 w-55 flex-col items-center justify-center rounded-[20px] border border-[#5e4c37] bg-[#21170b] shadow-lg">
                        <div className="flex h-18 w-18 items-center justify-center rounded-full bg-[#ff8a00] text-[22px]">SR</div>
                        <div className="mt-2 text-[18px] text-[#d8d0c3]">You</div>
                      </div>
                    )}
                    <div className="absolute bottom-5 left-5 flex items-center gap-3">
                      <span className="rounded-full bg-black/40 px-4 py-2 text-[18px] text-white">{participant.name}</span>
                      {participant.muted ? (
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d14f52] text-white">
                          <MicOff size={20} />
                        </span>
                      ) : (
                        <span className="text-[#10c88d]">
                          <Mic size={24} />
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <aside className="flex min-h-0 flex-col bg-[#1a1714]">
                <div className="border-b border-[#2b241e] px-7 py-7">
                  <div className="mb-6 text-[18px] uppercase tracking-[0.14em] text-[#7280a3]">In-call chat</div>
                  <div className="space-y-7">
                    {callChat.map((entry) => (
                      <div key={entry.name + entry.text} className="flex gap-4">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[18px] ${entry.tone}`}>{entry.initials}</div>
                        <div className="text-[18px] leading-[1.2] text-[#dbe1ed]">
                          <div className="mb-1 font-medium">{entry.name}</div>
                          <div>{entry.text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 px-7 py-7">
                  <div className="mb-6 text-[18px] uppercase tracking-[0.14em] text-[#7280a3]">Participants - 4</div>
                  <div className="space-y-7">
                    {callParticipants.map((participant) => (
                      <div key={participant.name} className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full text-[18px] ${participant.tone}`}>{participant.initials}</div>
                          <div className="text-[18px] text-[#edf0f7]">{participant.name}</div>
                        </div>
                        {participant.muted ? (
                          <MicOff className="text-[#eb4747]" size={22} />
                        ) : (
                          <Mic className="text-[#10c88d]" size={22} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#2b241e] px-7 py-7">
                  <div className="flex items-center gap-3">
                    <input
                      value={draftMessage}
                      onChange={(event) => setDraftMessage(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey) {
                          event.preventDefault();
                          handleSubmitMessage();
                        }
                      }}
                      placeholder="Send a message..."
                      className="h-18 flex-1 rounded-full border border-[#48413b] bg-[#272420] px-7 text-[18px] text-white outline-none placeholder:text-[#bbb5aa]"
                    />
                    <button
                      onClick={handleSubmitMessage}
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ff7f07] text-white"
                    >
                      <Send size={22} />
                    </button>
                  </div>
                </div>
              </aside>
            </div>

            <footer className="flex items-center justify-center gap-5 border-t border-[#2b241e]">
              <button className="flex h-20 w-20 items-center justify-center rounded-[18px] border border-[#4a433d] bg-[#171411] text-white">
                <MicOff size={22} />
              </button>
              <button
                onClick={isScreenSharing ? () => void stopScreenShare() : () => void startScreenShare()}
                className="flex h-20 w-20 items-center justify-center rounded-[18px] border border-[#4a433d] bg-[#171411] text-white"
              >
                <MonitorUp size={22} />
              </button>
              <button className="flex h-20 w-20 items-center justify-center rounded-[18px] border border-[#4a433d] bg-[#171411] text-white">
                <Video size={22} />
              </button>
              <button className="flex h-20 w-20 items-center justify-center rounded-[18px] border border-[#4a433d] bg-[#171411] text-white">
                <Smile size={22} />
              </button>
              <div className="h-14 w-px bg-[#2b241e]" />
              <button
                onClick={() => endCall(true)}
                className="flex h-20 w-20 items-center justify-center rounded-[18px] border border-[#4a433d] bg-[#171411] text-white"
              >
                <PhoneOff size={22} />
              </button>
            </footer>
          </div>
        ) : (
          <div className="grid h-full grid-cols-[112px_420px_minmax(0,1fr)_440px] bg-[#1c1916]">
            <aside className="flex flex-col border-r border-[#2a2116] bg-[#231405]">
              <div className="flex items-center justify-center px-5 py-7">
                <button className="flex h-16 w-16 items-center justify-center rounded-[18px] bg-[#ff7f07] text-white shadow-[0_12px_30px_rgba(255,127,7,0.25)]">
                  <MessageSquareText size={28} />
                </button>
              </div>

              <div className="flex-1 px-4">
                <div className="space-y-7">
                  {sidebarActions.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        title={item.label}
                        className={`relative flex h-18 w-18 items-center justify-center rounded-[20px] transition ${
                          item.active
                            ? 'bg-[#5b2c05] text-[#ffc180]'
                            : 'text-[#b4bfd8] hover:bg-[#302114] hover:text-white'
                        }`}
                      >
                        {item.active && <span className="absolute left-4 h-9 w-1.5 rounded-full bg-[#ff7f07]" />}
                        <Icon size={28} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#2a2116] px-5 py-7">
                <div className="relative inline-flex">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ff7f07] text-[22px] font-medium text-white">
                    {getInitials(user.name)}
                  </div>
                  <span className="absolute bottom-1 right-0 h-5 w-5 rounded-full border-4 border-[#231405] bg-[#10c88d]" />
                </div>
              </div>
            </aside>

            <section className="flex min-w-0 flex-col border-r border-[#2a2116] bg-[#1d1106]">
              <div className="border-b border-[#2a2116] px-7 py-6">
                <div className="mb-6 flex items-center justify-between">
                  <div className="text-[24px] font-medium text-white">Luma Design Co</div>
                  <ChevronDown className="text-white" size={22} />
                </div>
                <div className="relative">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#a4b1cb]" size={24} />
                  <input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search"
                    className="h-14 w-full rounded-2xl border border-[#392718] bg-[#302114] pl-14 pr-20 text-[18px] text-white outline-none placeholder:text-[#a4b1cb]"
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[14px] text-[#7280a3]">Ctrl K</span>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6">
                <div className="mb-10">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="text-[16px] uppercase tracking-[0.14em] text-[#7280a3]">Channels</div>
                    <button
                      onClick={() => {
                        setUserSearchQuery('');
                        setShowNewGroupModal(true);
                      }}
                      className="rounded-xl bg-[#2b1b10] p-2 text-[#ffb15f]"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {groupedConversations.channels.map((conversation) => (
                      <button
                        key={conversation.id}
                        onClick={() => handleSelectConversation(conversation.id)}
                        className={`flex w-full items-center gap-4 rounded-[18px] px-4 py-3 text-left ${
                          selectedConversation === conversation.id
                            ? 'bg-[#5b2c05] text-[#ffc180]'
                            : 'text-[#a7b1c7] hover:bg-[#2b1b10] hover:text-white'
                        }`}
                      >
                        <Hash size={24} />
                        <span className="flex-1 text-[20px] font-medium">{conversation.name}</span>
                        {conversation.unread > 0 && (
                          <span className="rounded-full bg-[#ff7f07] px-3 py-1 text-[14px] font-semibold text-white">
                            {conversation.unread}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <div className="text-[16px] uppercase tracking-[0.14em] text-[#7280a3]">Direct messages</div>
                    <button
                      onClick={() => {
                        setUserSearchQuery('');
                        setShowNewChatModal(true);
                      }}
                      className="rounded-xl bg-[#2b1b10] p-2 text-[#ffb15f]"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  <div className="space-y-5">
                    {groupedConversations.direct.map((conversation) => {
                      const initials = getInitials(conversation.name);
                      return (
                        <button
                          key={conversation.id}
                          onClick={() => handleSelectConversation(conversation.id)}
                          className="flex w-full items-center gap-4 text-left"
                        >
                          <div className="flex items-center gap-4">
                            <span className={`h-3.5 w-3.5 rounded-full ${conversation.online ? 'bg-[#10c88d]' : 'bg-[#7e89a0]'}`} />
                            <span className="text-[20px] text-[#a7b1c7]">{conversation.name}</span>
                          </div>
                          <div className="ml-auto flex items-center gap-3">
                            {conversation.name === 'Maya Lee' && (
                              <span className="rounded-full bg-[#5b2c05] px-3 py-1 text-[14px] text-[#ffb15f]">in call</span>
                            )}
                            {conversation.unread > 0 && (
                              <span className="rounded-full bg-[#ff7f07] px-3 py-1 text-[14px] font-semibold text-white">
                                {conversation.unread}
                              </span>
                            )}
                            <span className={`flex h-11 w-11 items-center justify-center rounded-full text-[16px] font-medium ${getAvatarTone(initials)}`}>
                              {initials}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-auto flex items-center gap-4 border-t border-[#2a2116] px-7 py-6">
                <div className={`flex h-14 w-14 items-center justify-center rounded-full text-[20px] font-medium ${getAvatarTone(getInitials(user.name))}`}>
                  {getInitials(user.name)}
                </div>
                <div>
                  <div className="text-[18px] font-medium text-white">{user.name}</div>
                  <div className="text-[16px] text-[#7f92b6]">Active now</div>
                </div>
              </div>
            </section>

            <main className="flex min-w-0 flex-col border-r border-[#4a443d] bg-[#353330]">
              {selectedConv && (
                <>
                  <header className="flex items-start justify-between border-b border-[#4a443d] px-8 py-7">
                    <div className="flex items-start gap-5">
                      <div className="flex h-16 w-16 items-center justify-center rounded-[18px] bg-[#fff0dd] text-[#f47a00]">
                        {selectedConv.type === 'group' ? <Hash size={30} /> : getInitials(selectedConv.name)}
                      </div>
                      <div>
                        <div className="max-w-60 text-[22px] font-medium leading-[1.15] text-white">
                          {selectedConv.type === 'group' ? selectedConv.name : selectedConv.name}
                        </div>
                        <div className="mt-2 text-[16px] leading-[1.2] text-[#d0c8bc]">
                          {selectedConv.type === 'group' ? '6 members - 2 online' : selectedConv.online ? 'active now' : 'offline'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <button className="h-14 w-14 rounded-2xl border border-[#6d665d] bg-transparent text-[#c7c0b4]" />
                      <button className="h-14 w-14 rounded-2xl border border-[#6d665d] bg-transparent text-[#c7c0b4]" />
                      <button
                        onClick={() => void startCall()}
                        className="h-14 w-14 rounded-2xl border border-[#6d665d] bg-transparent text-[#c7c0b4]"
                      />
                    </div>
                  </header>

                  <div className="min-h-0 flex-1 overflow-y-auto px-8 py-8">
                    <div className="mb-8 flex justify-center">
                      <div className="rounded-full border border-[#514c45] bg-[#2f2d2a] px-8 py-2 text-[16px] text-[#cbc3b5]">
                        Monday, Apr 28
                      </div>
                    </div>

                    <div className="space-y-9">
                      {messages.map((message, index) => (
                        <div key={message.id} className={`flex gap-5 ${message.isMine ? 'justify-end' : ''}`}>
                          {!message.isMine && (
                            <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-[18px] font-medium ${getAvatarTone(message.senderAvatar)}`}>
                              {message.senderAvatar}
                            </div>
                          )}

                          <div className={`max-w-90 ${message.isMine ? 'items-end' : ''}`}>
                            <div className={`mb-2 flex items-end gap-4 ${message.isMine ? 'justify-end' : ''}`}>
                              <div className="text-[18px] font-medium text-white">{message.senderName}</div>
                              <div className="text-[16px] text-[#b7b0a5]">{message.timestamp}</div>
                            </div>

                            <div className={`text-[18px] leading-normal text-white ${message.isMine ? 'text-right' : ''}`}>
                              {message.content}
                            </div>

                            {!message.isMine && index === 0 && selectedConv.type === 'group' && (
                              <>
                                <div className="mt-6 w-73 rounded-[22px] border border-[#4f4942] bg-[#302e2b] p-6">
                                  <div className="flex gap-5">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-[18px] bg-[#fff0dd] text-[#f47a00]">
                                      <FileText size={28} />
                                    </div>
                                    <div>
                                      <div className="text-[18px] font-medium leading-[1.15] text-white">Design-System-v3.fig</div>
                                      <div className="mt-5 text-[16px] leading-[1.2] text-[#b7b0a5]">4.2 MB - Figma file</div>
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-4 flex gap-3">
                                  <div className="rounded-full border border-[#4f4942] bg-[#2c2a27] px-5 py-2 text-[16px] text-[#e9e1d7]">Eyes 3</div>
                                  <div className="rounded-full border border-[#4f4942] bg-[#2c2a27] px-5 py-2 text-[16px] text-[#e9e1d7]">Approved 2</div>
                                </div>
                              </>
                            )}
                          </div>

                          {message.isMine && (
                            <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-[18px] font-medium ${getAvatarTone(getInitials(user.name))}`}>
                              {getInitials(user.name)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#4a443d] px-8 py-6">
                    <div className="rounded-[20px] border border-[#666058] bg-[#31302d]">
                      <textarea
                        value={draftMessage}
                        onChange={(event) => setDraftMessage(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            handleSubmitMessage();
                          }
                        }}
                        placeholder={messagePlaceholder}
                        rows={1}
                        className="h-24 w-full resize-none rounded-t-[20px] bg-transparent px-7 py-6 text-[18px] text-white outline-none placeholder:text-[#b7b0a5]"
                      />
                      <div className="flex items-center justify-between border-t border-[#4a443d] px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-[#6d665d] text-[#c7c0b4]">
                            <Paperclip size={20} />
                          </button>
                          <button className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-[#6d665d] text-[#c7c0b4]">
                            <ImageIcon size={20} />
                          </button>
                          <button className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-[#6d665d] text-[#c7c0b4]">
                            <Smile size={20} />
                          </button>
                        </div>
                        <button
                          onClick={handleSubmitMessage}
                          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ff7f07] text-white shadow-[0_14px_30px_rgba(255,127,7,0.2)]"
                        >
                          <Send size={22} />
                        </button>
                      </div>
                    </div>
                    {callStatus && <div className="mt-3 text-[14px] text-[#cdb494]">{callStatus}</div>}
                  </div>
                </>
              )}
            </main>

            <aside className="flex min-w-0 flex-col bg-[#2a2825]">
              <div className="border-b border-[#4a443d] px-7 py-6 text-[18px] uppercase tracking-[0.14em] text-[#c4beb3]">Members - 6</div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="border-b border-[#4a443d] px-7 py-6">
                  <div className="space-y-5">
                    {workspaceMembers.map((member) => (
                      <div key={member.name} className="flex items-center gap-4">
                        <div className={`flex h-14 w-14 items-center justify-center rounded-full text-[18px] font-medium ${member.tone}`}>
                          {member.initials}
                        </div>
                        <div>
                          <div className="text-[18px] font-medium text-white">{member.name}</div>
                          <div className={`text-[16px] ${getStatusTextColor(member.status)}`}>
                            <span className={`mr-2 inline-block h-2.5 w-2.5 rounded-full ${member.dot}`} />
                            {member.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-b border-[#4a443d] px-7 py-6">
                  <div className="mb-6 text-[18px] uppercase tracking-[0.14em] text-[#c4beb3]">Pinned files</div>
                  <div className="space-y-4">
                    {pinnedFiles.map((file) => (
                      <div key={file.title} className="flex items-center gap-4">
                        <div className={`flex h-14 w-16 items-center justify-center rounded-[14px] text-[18px] font-medium ${file.tone}`}>
                          {file.label}
                        </div>
                        <div>
                          <div className="text-[18px] font-medium text-white">{file.title}</div>
                          <div className="text-[16px] text-[#c4beb3]">{file.meta}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-7 py-6">
                  <div className="mb-6 text-[18px] uppercase tracking-[0.14em] text-[#c4beb3]">Upcoming</div>
                  <div className="rounded-[18px] border-l-4 border-[#ff7f07] bg-[#413224] px-6 py-5">
                    <div className="text-[18px] font-medium text-white">Design Sync</div>
                    <div className="mt-1 text-[16px] text-[#d7c9b8]">11:00 AM - 30 min</div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      <video ref={localVideoRef} autoPlay muted playsInline className="hidden" />
      <video ref={remoteVideoRef} autoPlay playsInline className="hidden" />

      {showNewChatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-xl rounded-[28px] border border-[#5e5348] bg-[#26211d] p-7 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="text-[28px] font-medium text-white">Start new chat</div>
              <button
                onClick={() => {
                  setShowNewChatModal(false);
                  setUserSearchQuery('');
                }}
                className="rounded-full bg-[#342c25] p-2 text-[#c8c0b4]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative mb-5">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#948a7e]" size={20} />
              <input
                value={userSearchQuery}
                onChange={(event) => setUserSearchQuery(event.target.value)}
                placeholder="Search teammates"
                className="h-14 w-full rounded-[18px] border border-[#4f463d] bg-[#302a25] pl-12 pr-4 text-[17px] text-white outline-none placeholder:text-[#948a7e]"
              />
            </div>

            <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
              {matchingUsers.map((candidate) => (
                <button
                  key={candidate.id}
                  onClick={() => {
                    handleStartDirectConversation(candidate.id);
                    setShowNewChatModal(false);
                    setUserSearchQuery('');
                  }}
                  className="flex w-full items-center gap-4 rounded-[18px] border border-transparent bg-[#312b25] px-4 py-4 text-left transition hover:border-[#ff7f07]/50"
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-full text-[16px] font-medium ${getAvatarTone(getInitials(candidate.name))}`}>
                    {getInitials(candidate.name)}
                  </div>
                  <div>
                    <div className="text-[18px] font-medium text-white">{candidate.name}</div>
                    <div className="text-[15px] text-[#aca395]">{candidate.email}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showNewGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-xl rounded-[28px] border border-[#5e5348] bg-[#26211d] p-7 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="text-[28px] font-medium text-white">Create a new channel</div>
              <button
                onClick={() => {
                  setShowNewGroupModal(false);
                  resetGroupDraft();
                }}
                className="rounded-full bg-[#342c25] p-2 text-[#c8c0b4]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-[16px] text-[#c8c0b4]">Channel name</label>
                <input
                  value={groupName}
                  onChange={(event) => setGroupName(event.target.value)}
                  placeholder="design-crit"
                  className="h-14 w-full rounded-[18px] border border-[#4f463d] bg-[#302a25] px-4 text-[17px] text-white outline-none placeholder:text-[#948a7e]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[16px] text-[#c8c0b4]">Invite teammates</label>
                <div className="relative mb-3">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#948a7e]" size={20} />
                  <input
                    value={userSearchQuery}
                    onChange={(event) => setUserSearchQuery(event.target.value)}
                    placeholder="Search users"
                    className="h-14 w-full rounded-[18px] border border-[#4f463d] bg-[#302a25] pl-12 pr-4 text-[17px] text-white outline-none placeholder:text-[#948a7e]"
                  />
                </div>
                <div className="max-h-55 space-y-2 overflow-y-auto rounded-[18px] border border-[#4f463d] bg-[#302a25] p-2">
                  {matchingUsers.map((candidate) => {
                    const checked = selectedGroupMemberIds.includes(candidate.id);
                    return (
                      <button
                        key={candidate.id}
                        type="button"
                        onClick={() => toggleGroupMember(candidate.id)}
                        className={`flex w-full items-center justify-between rounded-[14px] px-4 py-3 text-left ${
                          checked ? 'bg-[#4a2b0f]' : 'hover:bg-[#3a332d]'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-medium ${getAvatarTone(getInitials(candidate.name))}`}>
                            {getInitials(candidate.name)}
                          </div>
                          <div>
                            <div className="text-[17px] text-white">{candidate.name}</div>
                            <div className="text-[14px] text-[#aca395]">{candidate.email}</div>
                          </div>
                        </div>
                        <div className={`flex h-7 w-7 items-center justify-center rounded-md ${checked ? 'bg-[#ff7f07] text-white' : 'border border-[#60564b] text-transparent'}`}>
                          <X size={14} className={checked ? 'rotate-45' : ''} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowNewGroupModal(false);
                    resetGroupDraft();
                  }}
                  className="flex-1 rounded-2xl border border-[#5e5348] bg-[#302a25] px-4 py-3 text-[17px] text-[#dbd2c5]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateGroup}
                  disabled={!groupName.trim() || selectedGroupMemberIds.length === 0}
                  className="flex-1 rounded-2xl bg-[#ff7f07] px-4 py-3 text-[17px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Create channel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
